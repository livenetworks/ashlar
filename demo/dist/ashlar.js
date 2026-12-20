function dr() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function xe() {
  return dr() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function yt(t) {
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
function j(t, ...e) {
  let n = null;
  for (let a = 0; a < e.length; a++)
    if (e[a] && e[a].nodeType === 1) {
      n = e[a];
      break;
    }
  yt(n) && console.warn(t, ...e);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {});
function Ta(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function ka(t) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._persistSink = t;
}
function q(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a), t.dispatchEvent(new CustomEvent(e, {
    bubbles: !0,
    detail: a
  }));
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.dispatch = q);
function G(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a);
  const l = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(l), l;
}
function ur(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, q(t.dom, e, a);
}
function Kt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function mt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      mt(t, e);
    }), j("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function ee(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Dt(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function Ca(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function pn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function La(t, e) {
  return !t || !document.contains(t) || pn(t) || e && typeof t[e] != "function" ? !1 : ee(t);
}
const xa = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), Ia = /^(?:https?|mailto|tel):/i, qa = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, Ra = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function Ie(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function qe(t) {
  return !t || typeof t != "string" ? !1 : xa.has(t.trim().toLowerCase());
}
function Nt(t, e) {
  if (t == null) return !0;
  const n = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!n || !Ra.test(n) || Ia.test(n)) return !0;
  const a = e ? String(e).trim().toLowerCase() : "";
  return !!((a === "src" || a === "poster") && qa.test(n));
}
function hr(t, e) {
  if (!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  if (!n) return !1;
  const a = n.trim();
  if (!a || !Nt(a, "href")) return !1;
  const l = e.getAttribute("target");
  if (l && l.trim().toLowerCase() !== "_self" || e.hasAttribute("download")) return !1;
  const c = a.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (/^(?:mailto|tel):/i.test(c) || a === "#" || a.startsWith("#")) return !1;
  const i = typeof window < "u" && window.location ? window.location : null;
  if (i && i.origin && i.origin !== "null")
    try {
      const s = new URL(a, i.href || i.origin);
      if (s.origin === "null" || s.protocol !== "http:" && s.protocol !== "https:" || s.origin !== i.origin) return !1;
    } catch {
      return !1;
    }
  else if (/^\/\//.test(c) || i && e.hostname && e.hostname !== i.hostname) return !1;
  return !0;
}
function wt(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ashlar-value") ? t.getAttribute("data-ashlar-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function ot(t, e, n) {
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
function fr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function mn(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, l = {}, c = t.elements, i = {};
  if (n)
    for (let s = 0; s < c.length; s++) {
      const o = c[s];
      o.name && o.type === "checkbox" && !o.disabled && (i[o.name] = (i[o.name] || 0) + 1);
    }
  for (let s = 0; s < c.length; s++) {
    const o = c[s];
    if (!(!o.name || o.disabled || o.type === "file" || o.type === "submit" || o.type === "button") && !(a && o.matches && o.matches(a)))
      if (o.type === "checkbox")
        n && i[o.name] === 1 ? l[o.name] = o.checked : (l[o.name] || (l[o.name] = []), o.checked && l[o.name].push(o.value));
      else if (o.type === "radio")
        o.checked && (l[o.name] = o.value);
      else if (o.type === "select-multiple") {
        l[o.name] = [];
        for (let r = 0; r < o.options.length; r++)
          o.options[r].selected && l[o.name].push(o.options[r].value);
      } else if (n && o.type === "hidden")
        l[o.name] = o.value;
      else if (n && (o.type === "number" || o.type === "range")) {
        const r = Number(o.value);
        l[o.name] = o.value === "" || isNaN(r) ? null : r;
      } else
        l[o.name] = o.value;
  }
  return l;
}
function be(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function gn(t, e) {
  const n = t.elements, a = [], l = {};
  for (let c = 0; c < n.length; c++) {
    const i = n[c];
    i.name && i.type === "checkbox" && (l[i.name] = (l[i.name] || 0) + 1);
  }
  for (let c = 0; c < n.length; c++) {
    const i = n[c];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const s = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!s || !(s in e)) continue;
    const o = e[s];
    if (i.type === "checkbox") {
      if (Array.isArray(o))
        i.checked = o.indexOf(i.value) !== -1;
      else if (l[i.name] > 1) {
        const r = String(o).split(",").map(function(u) {
          return u.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = be(o);
      a.push(i);
    } else if (i.type === "radio")
      i.checked = i.value === String(o), a.push(i);
    else if (i.type === "select-multiple") {
      if (Array.isArray(o))
        for (let r = 0; r < i.options.length; r++)
          i.options[r].selected = o.indexOf(i.options[r].value) !== -1;
      a.push(i);
    } else
      i.value = o, i.tagName === "SELECT" && o != null && i.setAttribute("data-ashlar-value", o), a.push(i);
  }
  return a;
}
function _n(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(l) {
      a ? a.call(this, l, (c) => e.set.call(this, c)) : e.set.call(this, l);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = be, window.Ashlar.populateForm = gn, window.Ashlar.serializeForm = mn, window.Ashlar.resolveFormMethod = fr);
function St(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Xt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function pr(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const mr = {};
function Da(t, e) {
  mr[t] = e;
}
function Oa(t) {
  return mr[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = Da, window.Ashlar.getDataMapper = Oa);
function Z(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Gt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, mt(function() {
    new MutationObserver(function() {
      q(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const gr = {};
function _r(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  gr[n] = e;
}
function xt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return gr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = _r, window.Ashlar.getLocaleFallback = xt, window.Ashlar.ensureLocaleObserver = Gt);
function Ma(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const s = t[i];
    let o = 0, r = a.length;
    for (; o < r; ) {
      const u = o + r >> 1;
      t[a[u]] < s ? o = u + 1 : r = u;
    }
    n[i] = o > 0 ? a[o - 1] : -1, a[o] = i;
  }
  const l = new Array(a.length);
  let c = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    l[i] = t[c], c = n[c];
  return l;
}
function Na(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function _t(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const l = /* @__PURE__ */ new Map();
  for (let d = 0; d < e.length; d++) l.set(e[d], d);
  const c = [];
  let i = !0, s = !1;
  for (let d = t.firstChild; d; d = d.nextSibling) {
    const h = l.get(d);
    if (h === void 0) {
      s = !0;
      continue;
    }
    c.length && h < c[c.length - 1] && (i = !1), c.push(h);
  }
  if (s)
    if (!c.length)
      t.textContent = "";
    else
      for (let d = t.firstChild; d; ) {
        const h = d.nextSibling;
        l.has(d) || t.removeChild(d), d = h;
      }
  const o = new Uint8Array(e.length), r = i ? c : Ma(c);
  for (let d = 0; d < r.length; d++) o[r[d]] = 1;
  let u = null, g = null, f = null;
  for (let d = e.length - 1; d >= 0; d--) {
    const h = e[d];
    if (h.parentNode !== t) {
      g || (g = document.createDocumentFragment()), g.insertBefore(h, g.firstChild), f = h;
      continue;
    }
    g && (t.insertBefore(g, u), g = null, u = f), !o[d] && h.nextSibling !== u && Na(t, h, u), u = h;
  }
  g && t.insertBefore(g, u);
}
const Rn = {}, ue = /* @__PURE__ */ new Map();
function ye(t, e) {
  let n = ue.has(t) ? ue.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? ue.set(t, new WeakRef(n)) : ue.delete(t)), n ? n.content.cloneNode(!0) : (j("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function rt(t, e, n) {
  if (t) {
    const a = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (a) return a.content.cloneNode(!0);
  }
  return ye(e, n);
}
const bn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function Jt(t, e) {
  const n = e.parentElement, a = n ? n.closest(bn) : null;
  return a !== null && a !== t && t.contains(a);
}
function br(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function it(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(bn) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let s = 0; s < a.length; s++) {
    const o = a[s], r = e[o.getAttribute("data-ashlar-field")];
    r === void 0 || n && Jt(t, o) || br(o, r);
  }
  const l = t.querySelectorAll("[data-ashlar-attr]");
  for (let s = 0; s < l.length; s++) {
    const o = l[s];
    if (n && Jt(t, o)) continue;
    const r = o.getAttribute("data-ashlar-attr").split(",");
    for (let u = 0; u < r.length; u++) {
      const g = r[u].trim().split(":");
      if (g.length !== 2) continue;
      const f = g[0].trim();
      if (Ie(f)) {
        j('[ashlar-core] Refusing to bind unsafe attribute "' + f + '" in data-ashlar-attr', o);
        continue;
      }
      const d = e[g[1].trim()];
      if (d !== void 0)
        if (d === null)
          o.hasAttribute(f) && o.removeAttribute(f), f === "value" && "value" in o && o.value !== "" && (o.value = "");
        else {
          const h = String(d);
          if (qe(f) && !Nt(h, f)) {
            j('[ashlar-core] Refusing unsafe URL for "' + f + '" in fill()', o), o.hasAttribute(f) && o.removeAttribute(f);
            continue;
          }
          o.getAttribute(f) !== h && (o.setAttribute(f, h), f === "value" && "value" in o && (o.value = h));
        }
    }
  }
  const c = t.querySelectorAll("[data-ashlar-show]");
  for (let s = 0; s < c.length; s++) {
    const o = c[s], r = o.getAttribute("data-ashlar-show");
    r in e && !(n && Jt(t, o)) && o.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let s = 0; s < i.length; s++) {
    const o = i[s];
    if (n && Jt(t, o)) continue;
    const r = o.getAttribute("data-ashlar-class").split(",");
    for (let u = 0; u < r.length; u++) {
      const g = r[u].trim().split(":");
      if (g.length !== 2) continue;
      const f = g[0].trim(), d = g[1].trim();
      d in e && o.classList.toggle(f, !!e[d]);
    }
  }
  return t;
}
function Fa(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let a = 0; a < n.length; a++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[a], e ?? null), n[a].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      it(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(bn) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let l = 0; l < a.length; l++)
        n && Jt(e, a[l]) || br(a[l], null);
    }
})));
function yn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const c = n.currentNode;
    c.textContent.indexOf("{{") !== -1 && (c.textContent = c.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, s) {
        return e[s] != null ? e[s] : "";
      }
    ));
  }
  const a = function(c, i) {
    return e[i] != null ? e[i] : "";
  }, l = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && l.push(t);
  for (let c = 0; c < l.length; c++) {
    const i = l[c], s = Array.from(i.attributes);
    for (let o = 0; o < s.length; o++) {
      const r = s[o];
      if (r.value.indexOf("{{") !== -1) {
        if (Ie(r.name)) {
          j('[ashlar-core] Refusing to interpolate unsafe attribute "' + r.name + '" in fillTemplate()', i);
          continue;
        }
        const u = r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a);
        if (qe(r.name) && !Nt(u, r.name)) {
          j('[ashlar-core] Refusing unsafe URL for "' + r.name + '" in fillTemplate()', i), i.removeAttribute(r.name);
          continue;
        }
        i.setAttribute(r.name, u);
      }
    }
  }
  return t;
}
const Pa = /\{\{\s*(\w+)\s*\}\}/g;
function Dn(t, e) {
  return t.replace(Pa, function(n, a) {
    const l = e[a];
    return l ?? "";
  });
}
function yr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const c = n.currentNode;
    if (c.nodeValue.indexOf("{{") === -1) continue;
    const i = c.parentNode;
    e.push({ node: c, el: i.childNodes.length === 1 ? i : null, raw: c.nodeValue, last: c.nodeValue });
  }
  const a = [], l = Array.from(t.querySelectorAll("*"));
  l.push(t);
  for (let c = 0; c < l.length; c++) {
    const i = l[c].attributes;
    for (let s = 0; s < i.length; s++)
      if (i[s].value.indexOf("{{") !== -1) {
        if (Ie(i[s].name)) {
          j('[ashlar-core] Refusing to compile unsafe attribute "' + i[s].name + '" in compileTokens()', l[c]);
          continue;
        }
        a.push({ el: l[c], name: i[s].name, raw: i[s].value, last: i[s].value });
      }
  }
  return { texts: e, attrs: a };
}
function Qe(t, e) {
  const n = t.texts;
  for (let l = 0; l < n.length; l++) {
    const c = n[l], i = Dn(c.raw, e);
    i !== c.last && (c.last = i, c.el ? c.el.textContent = i : c.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let l = 0; l < a.length; l++) {
    const c = a[l], i = Dn(c.raw, e);
    if (qe(c.name) && !Nt(i, c.name)) {
      c.last !== Rn && j('[ashlar-core] Refusing unsafe URL for "' + c.name + '" in applyTokens()', c.el), c.last = Rn, c.el.hasAttribute(c.name) && c.el.removeAttribute(c.name);
      continue;
    }
    i !== c.last && (c.last = i, c.el.setAttribute(c.name, i), c.name === "value" && "value" in c.el && (c.el.value = i));
  }
}
function we(t, e, n, a, l) {
  const c = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let o = 0; o < n.length; o++) {
    const r = n[o];
    r !== null && (c.has(r) ? i.add(r) : c.add(r));
  }
  if (!i.size || !yt(a)) return;
  const s = l ? l + ' "' + e + '"' : '"' + e + '"';
  j(
    "[" + (t || "ashlar-core") + "] " + s + ": duplicate keys " + Array.from(i).map(function(o) {
      return JSON.stringify(o);
    }).join(", "),
    a
  );
}
const On = "data-ashlar-render-key", Mn = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function Nn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const l = t.slice(n, a), c = e.toLowerCase();
  Mn.lastIndex = 0;
  let i;
  for (; (i = Mn.exec(l)) !== null; )
    if (i[1].toLowerCase() === c) {
      const s = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return s !== "" ? s : null;
    }
  return null;
}
function ve(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && Nn(t.html, e) || Nn(t.html, "id") : null : null;
}
function Wt() {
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
function Ba(t, e, n, a, l, c) {
  const i = Wt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const u = r.nodeType === 1 ? r.getAttribute(On) : null;
    u !== null && i.add(u, r);
  }
  const s = [], o = [];
  for (let r = 0; r < e.length; r++) {
    const u = e[r], g = String(a(u));
    s.push(g);
    let f = i.take(g);
    if (!f) {
      const d = ye(n, c);
      if (!d || (yn(d, u), f = d.firstElementChild, !f)) continue;
      f.setAttribute(On, g);
    }
    l(f, u, r), o.push(f);
  }
  _t(t, o), we(c || "ashlar-core", n, s, t, "renderList");
}
function wn(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let l = 0; l < a.length; l++)
    n[a[l].getAttribute(e)] = a[l].textContent, a[l].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = yn, window.Ashlar.fill = it, window.Ashlar.ashlarFill = Fa, window.Ashlar.renderList = Ba);
function Q(t, e, n) {
  const a = t.getAttribute(e);
  return a === null ? n : a;
}
function Vt(t, e, n) {
  const a = parseInt(t.getAttribute(e), 10);
  return isNaN(a) ? n : a;
}
function kt(t, e, n = !1) {
  const a = t.getAttribute(e);
  if (a === null) return !!n;
  const l = a.trim().toLowerCase();
  return !(l === "false" || l === "0");
}
function vn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Pe = /* @__PURE__ */ new Map();
function wr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Pe.has(n)) return Pe.get(n);
  const a = new Set(t || []), l = function(c, i) {
    const s = c.getAttribute(i);
    return s !== null && a.has(s) ? s : e;
  };
  return Pe.set(n, l), l;
}
function vr(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function An(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function Ar(t, e, n, a, l) {
  if (!t || e === null) return !0;
  const c = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const s = (o) => {
    l ? j(o, l) : j(o);
  };
  if (i === "boolean") {
    const o = e.trim().toLowerCase();
    return o !== "" && o !== "true" && o !== "false" && o !== "1" && o !== "0" ? (s(`[${c}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const o = t.values || [];
    return o.includes(e) ? !0 : (s(`[${c}] Invalid value "${e}" for attribute "${n}". Allowed: ${o.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return s(`[${c}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const o = parseInt(e, 10);
    return t.min !== void 0 && o < t.min ? (s(`[${c}] Value ${o} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && o > t.max ? (s(`[${c}] Value ${o} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (s(`[${c}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (o) {
      return s(`[${c}] Invalid JSON for attribute "${n}": ${o.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function X(t, e, n) {
  for (const a in n) {
    const [l, c, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return l(e, c, i);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function Y(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    if (!a || !a.prop) continue;
    let l = a.read;
    if (!l && a.type)
      switch (a.type) {
        case "enum":
          l = wr(a.values, a.fallback);
          break;
        case "integer":
          l = Vt;
          break;
        case "float":
          l = vr;
          break;
        case "boolean":
          l = kt;
          break;
        case "list":
          l = vn;
          break;
        case "json":
          l = An;
          break;
        case "string":
        default:
          l = Q;
          break;
      }
    l || (l = Q), e[a.prop] = [l, n, a.fallback];
  }
  return e;
}
function Ua(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
  }
  return Object.keys(e).length ? e : null;
}
function Ha(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = X, window.Ashlar.attrSpec = Y, window.Ashlar.attrStr = Q, window.Ashlar.attrInt = Vt, window.Ashlar.attrBool = kt, window.Ashlar.attrList = vn, window.Ashlar.attrEnum = wr, window.Ashlar.attrFloat = vr, window.Ashlar.attrJson = An);
const Be = 100, Xe = /* @__PURE__ */ new Map();
let Ye = !1;
function za() {
  Xe.clear(), Ye = !1;
}
function Er() {
  return dr() ? {} : null;
}
function Sr(t, e, n, a) {
  let l = Xe.get(e);
  l || Xe.set(e, l = /* @__PURE__ */ new Map());
  let c = l.get(n);
  c || l.set(n, c = { count: 0, round: null }), c.round !== t && (c.round = t, Ye || (Ye = !0, setTimeout(za, 0)), ++c.count === Be && j(
    n ? "[ashlar-core] " + a + ': the effect for "' + n + '" ran ' + Be + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + Be + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Ae(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function Tr(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const c = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(c) && Ae(t, i), t.querySelectorAll) {
    const s = t.querySelectorAll(c);
    for (let o = 0; o < s.length; o++)
      Ae(s[o], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function Ka() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function Ue() {
  if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1), window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue)) {
    const t = window.Ashlar._bootQueue;
    window.Ashlar._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function kr() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function dt(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function Re() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function Cr(t) {
  const e = Re(), n = t.observed || [];
  for (let a = 0; a < n.length; a++) {
    const l = n[a];
    e.byAttr.has(l) || e.byAttr.set(l, []), e.byAttr.get(l).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const l = e.byDeclaredAttr.get(a);
      l.some((c) => c.componentTag === t.componentTag) || l.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = Ha(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const l of a)
        e.byReactive.has(l) || e.byReactive.set(l, []), e.byReactive.get(l).push(t);
  }
  t.persist && e.persist.push(t), En();
}
function Lr() {
  if (xe()) return null;
  const t = Re();
  if (t.reactiveWildcard.length > 0) return null;
  const e = /* @__PURE__ */ new Set();
  for (const n of t.byAttr.keys()) e.add(n);
  for (const n of t.byReactive.keys()) e.add(n);
  if (t.byDeclaredAttr)
    for (const n of t.byDeclaredAttr.keys()) e.add(n);
  return e.size || e.add("data-ashlar-debug"), Array.from(e);
}
function xr(t) {
  const e = Er();
  for (let n = 0; n < t.length; n++)
    try {
      Wa(t[n], e);
    } catch (a) {
      console.error("[ashlar-core] mutation handler failed", t[n].target, a);
    }
}
function ja() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const n = Lr(), a = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  n && (a.attributeFilter = n), t.observe(document.body, a), e.length && xr(e);
}
function En() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(ja));
}
function Fn(t, e, n, a, l) {
  for (let c = 0; c < t.length; c++) {
    const i = t[c];
    if (!e[i.attribute]) continue;
    const o = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    o && (l && Sr(l, e, n, i.componentTag), o(e, n, a));
  }
}
function Wa(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, l = Re(), c = l.byAttr.get(n), i = n.indexOf("data-") === 0 ? l.byReactive.get(n) : void 0, s = !!(l.byDeclaredAttr && l.byDeclaredAttr.has(n));
  if (!a && !c && !i && !(s && yt(t.target)))
    return;
  const o = t.target;
  if (t.oldValue === o.getAttribute(n)) return;
  if (s && yt(o)) {
    const u = l.byDeclaredAttr.get(n), g = o.getAttribute(n);
    for (let f = 0; f < u.length; f++)
      Ar(u[f].spec, g, n, u[f].componentTag, o);
  }
  if (window.Ashlar._debugSink && (a || c || i) && window.Ashlar._debugSink("attr", n, o, { oldValue: t.oldValue, newValue: o.getAttribute(n) }), i && Fn(i, o, n, t.oldValue, e), a && l.reactiveWildcard.length && Fn(l.reactiveWildcard, o, n, t.oldValue, e), !c) return;
  const r = c.length > 1 ? c.slice() : c;
  for (let u = 0; u < r.length; u++) {
    const g = r[u];
    if (!g._ashlarDisposed) {
      if (g.handler) {
        g.handler(o, n, t.oldValue);
        continue;
      }
      g.onAttributeChange && o[g.attribute] ? g.onAttributeChange(o, n) : (Tr(o, g.selector, g.attribute, g.ComponentFn), g.onInit && g.onInit(o));
    }
  }
}
function Ir() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = En, mt(function() {
    const t = new MutationObserver(xr);
    window.Ashlar._attrObserver = t;
    const e = Lr(), n = {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    };
    e && (n.attributeFilter = e), t.observe(document.body, n);
  }, "ashlar-core"));
}
function Ee() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function Se() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function Pn(t, e) {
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
function qr(t) {
  const e = Ee();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const i = n.nodeType === 1 ? n : n.parentElement;
    if (i && (i.isContentEditable || i.closest && i.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = e.slice(), l = Se(), c = l.length ? l.slice() : l;
  if (t.target && c.length)
    for (let i = 0; i < c.length; i++) {
      const s = c[i];
      if (s._ashlarDisposed) continue;
      const o = s.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(o) ? t.target : t.target.closest ? t.target.closest(o) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(o) : null;
      r && s.onSubtreeChange(r, t);
    }
  for (let i = 0; i < t.addedNodes.length; i++) {
    const s = t.addedNodes[i];
    if (s.nodeType !== 1) continue;
    const o = !!(s.firstElementChild || s.children && s.children.length);
    for (let r = 0; r < a.length; r++) {
      const u = a[r];
      if (u._ashlarDisposed) continue;
      const g = u.query;
      if (g && (s.matches && s.matches(g) && (u.ComponentFn && Ae(s, u), u.onInit && u.onInit(s)), o && s.querySelectorAll)) {
        const f = s.querySelectorAll(g);
        for (let d = 0; d < f.length; d++)
          u.ComponentFn && Ae(f[d], u), u.onInit && u.onInit(f[d]);
      }
    }
  }
  for (let i = 0; i < t.removedNodes.length; i++) {
    const s = t.removedNodes[i];
    if (s.nodeType !== 1 || document.contains(s)) continue;
    const o = !!(s.firstElementChild || s.children && s.children.length);
    for (let r = 0; r < a.length; r++) {
      const u = a[r];
      if (u._ashlarDisposed) continue;
      const g = u.query;
      if (g && (s.matches && s.matches(g) && Pn(s, u), o && s.querySelectorAll)) {
        const f = s.querySelectorAll(g);
        for (let d = 0; d < f.length; d++) Pn(f[d], u);
      }
    }
  }
}
function Je() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, mt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            qr(a);
          } catch (l) {
            console.error("[ashlar-core] lifecycle handler failed", a.target, l);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function Rr(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const l = n[a];
    if (l.type === "childList")
      try {
        qr(l);
      } catch (c) {
        console.error("[ashlar-core] lifecycle handler failed", l.target, c);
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
  const n = t ? Array.from(t) : [], a = { observed: n, handler: e };
  Cr(a), Ir();
  let l = !1;
  return function() {
    if (l) return;
    l = !0, a._ashlarDisposed = !0;
    const i = Re();
    for (let s = 0; s < n.length; s++) {
      const o = n[s], r = i.byAttr.get(o);
      if (r) {
        const u = r.indexOf(a);
        u !== -1 && r.splice(u, 1), r.length || i.byAttr.delete(o);
      }
    }
    En();
  };
}
function Va() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || /* @__PURE__ */ new WeakMap();
}
function De(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = Ee(), n = Va();
  if (e.indexOf(t) !== -1 && n.has(t))
    return Je(), n.get(t);
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && Se().push(t)), Je();
  let a = !1;
  function l() {
    if (a) return;
    a = !0, n.get(t) === l && n.delete(t), t._ashlarDisposed = !0;
    const c = Ee(), i = c.indexOf(t);
    i !== -1 && c.splice(i, 1);
    const s = Se(), o = s.indexOf(t);
    o !== -1 && s.splice(o, 1);
  }
  return n.set(t, l), l;
}
function z(t, e, n, a, l = {}) {
  const c = l.extraAttributes || [], i = l.onAttributeChange || null, s = l.onSubtreeChange || null, o = l.onInit || null, r = l.onAttrChange || null, u = l.effects || null, g = l.attributes || null, f = g ? Ua(g) : u, d = g ? new Set(Object.keys(g)) : null, h = l.persist || null;
  function w(I) {
    const b = I || document.body;
    if (Tr(b, t, e, n), g && xe())
      for (const _ in g) {
        const E = g[_], v = Array.from(b.querySelectorAll("[" + _ + "]"));
        b.matches && b.matches("[" + _ + "]") && v.push(b);
        for (let y = 0; y < v.length; y++) {
          const T = v[y];
          yt(T) && Ar(E, T.getAttribute(_), _, a, T);
        }
      }
    o && o(b);
  }
  const p = [];
  if (t.indexOf("[") !== -1) {
    const I = /\[([\w-]+)/g;
    let b;
    for (; (b = I.exec(t)) !== null; )
      p.push(b[1]);
  } else
    p.push(t);
  Cr({
    selector: t,
    attribute: e,
    componentTag: a,
    attributes: g,
    ComponentFn: n,
    onInit: o,
    observed: p.concat(c),
    onAttributeChange: i,
    onAttrChange: r,
    effects: f,
    declared: d,
    persist: h
  }), Ir();
  const m = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, A = l.subtreeQuery || (m ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: o,
    onSubtreeChange: s,
    query: A
  };
  Ee().push(S), s && A && Se().push(S), Je(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = w, window.Ashlar.registerComponent = z, window.Ashlar.observeLifecycle = De, window.Ashlar.observeAttributes = $t, window.Ashlar.withoutLifecycle = Rr);
  function C() {
    kr() > 0 ? dt(function() {
      w(document.body);
    }) : w(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", C) : C(), w;
}
function Oe(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    if (!(a === "" || a == null) && (e = !0, !Number.isFinite(Number(a))))
      return "string";
  }
  return e ? "number" : "string";
}
function Me(t, e, n, a) {
  if (n === "number") {
    const i = parseFloat(t), s = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(s) ? 0 : s);
  }
  const l = t != null ? String(t) : "", c = e != null ? String(e) : "";
  return a ? a.compare(l, c) : l < c ? -1 : l > c ? 1 : 0;
}
function Ot(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const l = Er();
      l && Sr(l, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Ot);
function Dr(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, l = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const c = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let u = 0, g = 0, f = t.queryGen ?? 0, d = { sort: null, filters: {}, search: "" }, h = null, w = 0, p = 0, m = 0, A = !1;
  function S(E) {
    o.set(E, ++w);
  }
  function C() {
    const E = Math.min(p, u), v = Math.min(m, u);
    if (v <= E) return [E, E];
    const y = Math.min(a, Math.floor(Math.max(0, e - (v - E)) / 2)), T = Math.max(0, E - y), L = Math.min(u, v + y);
    return [T, L];
  }
  function I() {
    return !!(d && (d.search || d.filters && Object.keys(d.filters).length));
  }
  function b() {
    const [E, v] = m > p ? C() : [0, Math.min(e, u)], y = Math.max(e, v - E);
    if (s.size <= y) return;
    const T = Array.from(s.keys()).sort(function(k, x) {
      const D = k >= E && k < v, O = x >= E && x < v;
      return D !== O ? D ? 1 : -1 : (o.get(k) || 0) - (o.get(x) || 0);
    });
    let L = 0;
    for (; s.size > y && L < T.length; )
      s.delete(T[L]), o.delete(T[L]), L++;
  }
  function _(E, v) {
    r.add(E), c(d, E, v);
  }
  return {
    get: function(E) {
      return s.get(E);
    },
    has: function(E) {
      return s.has(E);
    },
    peek: function() {
      return s.size ? s.values().next().value : void 0;
    },
    get logicalTotal() {
      return u;
    },
    get grandTotal() {
      return g;
    },
    get queryGen() {
      return f;
    },
    get size() {
      return s.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, v) {
      clearTimeout(h), p = E, m = v;
      for (let D = E; D < v; D++)
        s.has(D) && S(D);
      if (b(), u <= 0) return;
      const [y, T] = C();
      if (T <= y) return;
      const L = Math.floor(y / n), k = Math.floor(Math.max(0, T - 1) / n);
      let x = -1;
      for (let D = L; D <= k; D++) {
        const O = D * n, F = Math.min(n, u - O);
        let P = !1;
        const H = Math.max(O, y), U = Math.min(O + F, T);
        for (let K = H; K < U; K++)
          if (!s.has(K)) {
            P = !0;
            break;
          }
        if (P && !r.has(O)) {
          x = O;
          break;
        }
      }
      x !== -1 && (h = setTimeout(function() {
        _(x, n);
      }, l));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== f) return !1;
      const v = E.offset || 0, y = E.data || [];
      let T = 0;
      for (let L = 0; L < y.length; L++)
        y[L] != null && T++;
      if (T === 0 && E.filtered > 0)
        return r.delete(v), !1;
      A && (s.clear(), o.clear(), A = !1), g = E.total != null ? E.total : g, u = E.filtered != null ? E.filtered : E.data ? E.data.length : u;
      for (let L = 0; L < y.length; L++)
        y[L] != null && (s.set(v + L, y[L]), S(v + L));
      return r.delete(v), b(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (d = E), _(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(E) {
      f++, r.clear(), clearTimeout(h), E && (d = E), A = !0, _(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      f++, r.clear(), clearTimeout(h), A = !0;
      const E = Math.max(0, Math.floor(p / n) * n);
      _(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      f++, clearTimeout(h), s.clear(), o.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let v = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const y = E.windowSize < e;
        e = E.windowSize, y && b(), v = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (a = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (l = E.fetchDebounce), this.ensure(p, m), v && i();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (g = E, I() || (u = E), i());
    }
  };
}
const Te = 200, Or = 15;
function Ze(t, e, n, a, l = Or, c = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / c), s = Math.min(i, Math.floor(Math.max(0, t) / n)), o = Math.max(0, s - l), r = Math.min(i, o + Math.ceil(e / n) + 2 * l);
  return {
    start: o * c,
    end: Math.min(a, r * c),
    topPadding: o * n,
    bottomPadding: (i - r) * n
  };
}
function Mr(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const a = getComputedStyle(n);
    if ((a.overflowY === "auto" || a.overflowY === "scroll") && e.push(n), a.position === "fixed") break;
  }
  return e;
}
function ke(t, e) {
  const n = Mr(t).concat(document.scrollingElement), a = n.map(function(l) {
    return l.scrollTop;
  });
  e(), n.forEach(function(l, c) {
    l.scrollTo({ top: a[c], behavior: "instant" });
  });
}
function Nr({ host: t, body: e, from: n = e, onFrame: a, onResize: l }) {
  let c = [], i = [], s = t.offsetWidth, o = !1, r = null;
  const u = new ResizeObserver(g);
  function g() {
    r === null && (r = requestAnimationFrame(d));
  }
  function f() {
    o = !0, g();
  }
  function d() {
    r = null;
    const p = s;
    s = t.offsetWidth, s && ((o || s !== p) && (o = !1, w(), h(), l()), a());
  }
  function h() {
    c = Mr(n), c.concat(window).forEach(function(p) {
      p.addEventListener("scroll", g, { passive: !0 });
    }), c.concat(t).forEach(function(p) {
      u.observe(p);
    }), i = c.filter(function(p) {
      return p !== t && t.contains(p);
    }).concat(t).map(function(p) {
      return { el: p, value: p.style.overflowAnchor };
    }), i.forEach(function(p) {
      p.el.style.overflowAnchor = "none";
    });
  }
  function w() {
    c.concat(window).forEach(function(p) {
      p.removeEventListener("scroll", g);
    }), u.disconnect(), i.forEach(function(p) {
      p.el.style.overflowAnchor = p.value;
    });
  }
  return h(), window.addEventListener("resize", f, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const p = c.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      p.push({ top: 0, height: window.innerHeight });
      const m = p.reduce(function(S, C) {
        const I = Math.min(S.height, C.height), b = S.top + S.height - I;
        return { top: Math.max(S.top, Math.min(C.top, b)), height: I };
      }), A = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: m.top - A, height: m.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(p) {
      (c.find(function(A) {
        return A.scrollHeight > A.clientHeight;
      }) || window).scrollBy({ top: p, behavior: "instant" });
    },
    destroy: function() {
      w(), window.removeEventListener("resize", f), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Fr(t) {
  return (t || "").replace(/^#/, "");
}
function It(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = Fr(e);
  if (!a) return n;
  const l = a.split("&");
  for (let c = 0; c < l.length; c++) {
    const i = l[c];
    if (!i) continue;
    const s = i.indexOf(":"), o = s > -1 ? i.slice(0, s) : i, r = s > -1 ? i.slice(s + 1) : "";
    if (o)
      try {
        n[o] = decodeURIComponent(r);
      } catch {
        n[o] = r;
      }
  }
  return n;
}
function lt(t) {
  if (!t) return null;
  const e = It();
  return t in e ? e[t] : null;
}
function ft(t, e) {
  if (!t) return;
  const n = It();
  e == null ? delete n[t] : n[t] = String(e);
  const l = Object.keys(n).map(function(c) {
    const i = n[c];
    return i === "" ? c : c + ":" + encodeURIComponent(i);
  }).join("&");
  Fr(location.hash) !== l && (location.hash = l);
}
function Sn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function vt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function Pr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function tn(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Br(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function en(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), l = a ? a.split(",").map(function(c) {
    try {
      return decodeURIComponent(c);
    } catch {
      return c;
    }
  }).filter(Boolean) : [];
  return { key: n, values: l };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = It, window.Ashlar.hashGet = lt, window.Ashlar.hashSet = ft, window.Ashlar.hashLinkClick = Sn, window.Ashlar.resolveHashNamespace = vt, window.Ashlar.hashSortEncode = Pr, window.Ashlar.hashSortDecode = tn, window.Ashlar.hashFilterEncode = Br, window.Ashlar.hashFilterDecode = en);
function Ga(t) {
  return (t || "").replace(/^\?/, "");
}
function nn(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = Ga(e);
  if (!a) return n;
  const l = new URLSearchParams(a);
  for (const [c, i] of l.entries())
    n[c] = i;
  return n;
}
function Mt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function Ne(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function qt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "_" + e : a : e || null;
}
function Ur(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function rn(t, e) {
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
function Hr(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function an(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = nn, window.Ashlar.queryGet = Mt, window.Ashlar.querySet = Ne, window.Ashlar.resolveQueryParam = qt, window.Ashlar.querySortEncode = Ur, window.Ashlar.querySortDecode = rn, window.Ashlar.queryFilterEncode = Hr, window.Ashlar.queryFilterDecode = an);
function Ce(t, e, n, a) {
  const l = typeof a == "number" ? a : 4, c = window.innerWidth, i = window.innerHeight, s = e.width, o = e.height, r = (n || "bottom").split("-"), u = r[0], g = r[1] === "start" || r[1] === "end" ? r[1] : "center", f = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, d = f[u] || f.bottom;
  function h(S) {
    return S === "top" || S === "bottom" ? g === "start" ? t.left : g === "end" ? t.right - s : t.left + (t.width - s) / 2 : g === "start" ? t.top : g === "end" ? t.bottom - o : t.top + (t.height - o) / 2;
  }
  function w(S) {
    let C, I, b = !0;
    return S === "top" ? (C = t.top - l - o, I = h(S), C < 0 && (b = !1)) : S === "bottom" ? (C = t.bottom + l, I = h(S), C + o > i && (b = !1)) : S === "left" ? (C = h(S), I = t.left - l - s, I < 0 && (b = !1)) : (C = h(S), I = t.right + l, I + s > c && (b = !1)), { top: C, left: I, side: S, fits: b };
  }
  let p = null;
  for (let S = 0; S < d.length; S++) {
    const C = w(d[S]);
    if (C.fits) {
      p = C;
      break;
    }
  }
  p || (p = w(d[0]));
  let m = p.top, A = p.left;
  return s >= c ? A = 0 : (A < 0 && (A = 0), A + s > c && (A = c - s)), o >= i ? m = 0 : (m < 0 && (m = 0), m + o > i && (m = i - o)), { top: m, left: A, placement: p.side };
}
function sn(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, l = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const c = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = l, { width: c, height: i };
}
let ne = null;
const $a = "ashlar:storage-salt:v1", Bn = 32768;
function Un(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += Bn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + Bn, n))
    );
  return btoa(e);
}
function Hn(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let l = 0; l < n; l++)
    a[l] = e.charCodeAt(l);
  return a;
}
function zr(t, e) {
  let n = ne, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function Qa(t, e = {}) {
  if (!t)
    throw new Error("[ashlar-crypto] Key derivation failed: Secret string is required");
  const n = e.method || "pbkdf2", a = new TextEncoder();
  if (n === "sha256") {
    const o = await crypto.subtle.digest("SHA-256", a.encode(t));
    return crypto.subtle.importKey(
      "raw",
      o,
      { name: "AES-GCM" },
      !1,
      ["encrypt", "decrypt"]
    );
  }
  const l = e.salt || $a, c = typeof l == "string" ? a.encode(l) : l, i = e.iterations || 1e5, s = await crypto.subtle.importKey(
    "raw",
    a.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: c,
      iterations: i,
      hash: "SHA-256"
    },
    s,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function zn(t, e = {}) {
  if (!t) {
    ne = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    ne = await Qa(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), ne = null, n;
  }
}
function he() {
  return ne;
}
async function Xa(t, e, n) {
  const { key: a } = zr(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const l = new TextEncoder(), c = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), s = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: c },
      a,
      l.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Un(c),
      data: Un(new Uint8Array(s))
    };
  } catch (l) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", l), new Error("[ashlar-crypto] Encryption failed: " + (l && l.message ? l.message : String(l)));
  }
}
async function Ya(t, e, n) {
  const { key: a, options: l } = zr(e), c = l.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!a) {
    if (c)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (c)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const i = new TextDecoder(), s = Hn(t.iv), o = Hn(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: s },
      a,
      o
    ), u = i.decode(r);
    try {
      return JSON.parse(u);
    } catch {
      return u;
    }
  } catch (i) {
    if (c)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", i), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (i && i.message ? i.message : String(i)));
  }
}
function ht() {
  const t = typeof crypto < "u" ? crypto : null;
  if (t && typeof t.randomUUID == "function")
    return t.randomUUID();
  if (!t || typeof t.getRandomValues != "function")
    throw new Error("[ashlar-core/crypto] uuid(): no cryptographically secure random source (crypto.getRandomValues) is available");
  const e = t.getRandomValues(new Uint8Array(16));
  e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
  const n = Array.from(e, (a) => a.toString(16).padStart(2, "0")).join("");
  return n.slice(0, 8) + "-" + n.slice(8, 12) + "-" + n.slice(12, 16) + "-" + n.slice(16, 20) + "-" + n.slice(20);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = ht);
function Kr(t, e = 100, n = 0) {
  const a = parseFloat(String(t)) || 0, l = parseFloat(String(e)) || 100, c = parseFloat(String(n)) || 0, i = Math.max(c, Math.min(a, l)), s = l - c;
  let o = 0;
  return s > 0 && (o = (i - c) / s * 100), o = Math.max(0, Math.min(100, o)), {
    value: a,
    min: c,
    max: l,
    clampedValue: i,
    percentage: o
  };
}
function ae() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function at(t) {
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
      const c = +a[1], i = +a[2], s = +a[3], o = new Date(c, i - 1, s);
      return o.getFullYear() !== c || o.getMonth() !== i - 1 || o.getDate() !== s ? null : o;
    }
    const l = new Date(n);
    return isNaN(l.getTime()) ? null : l;
  }
  return null;
}
function Ut(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), a = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + a;
}
const bt = {};
function ie(t) {
  const e = t || "default";
  if (!bt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), a = n.formatToParts(1234.5);
    let l = "", c = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (l = a[i].value), a[i].type === "decimal" && (c = a[i].value);
    bt[e] = { groupSep: l, decimalSep: c, fmt: n };
  }
  return bt[e];
}
function Tn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function Ja(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = ie(e), l = Tn(n, a.groupSep, a.decimalSep);
  if (l === "" || l === "-") return NaN;
  const c = parseFloat(l);
  return isNaN(c) ? NaN : c;
}
function nt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", l = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, c = n.userDecimals != null ? n.userDecimals : null;
  if (l !== null) {
    const i = a + "|max:" + l;
    return bt[i] || (bt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: l
    })), bt[i].format(t);
  }
  if (c !== null && c > 0) {
    const i = a + "|exact:" + c;
    return bt[i] || (bt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: c,
      maximumFractionDigits: c
    })), bt[i].format(t);
  }
  return ie(e).fmt.format(t);
}
function Zt(t) {
  return String(t || "").trim().toLowerCase();
}
function on(t) {
  const e = Zt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Za(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function jr(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (n.indexOf(e[a]) === -1) return !1;
  return !0;
}
function ti(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function kn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function ei(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function ni(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function ri(t, e) {
  return (e || "GET") + " " + (t || "");
}
function ai(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function a(i, s) {
    s = s || {};
    const o = ei(i), r = ni(i, s), u = ri(o, r);
    ai(r) && e.has(u) && (e.get(u).abort(), e.delete(u));
    const g = new AbortController(), f = s.signal;
    let d = null;
    f && (f.aborted ? g.abort(f.reason) : (d = function() {
      g.abort(f.reason);
    }, f.addEventListener("abort", d, { once: !0 })));
    const h = Object.assign({}, s, { signal: g.signal });
    return e.set(u, g), t(i, h).finally(function() {
      f && d && f.removeEventListener("abort", d), e.get(u) === g && e.delete(u);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function l(i) {
    if (!i.detail || !i.detail.url) return;
    const s = i.target, o = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const u = new AbortController(), g = i.detail.signal;
    let f = null;
    g && (g.aborted ? u.abort(g.reason) : (f = function() {
      u.abort(g.reason);
    }, g.addEventListener("abort", f, { once: !0 }))), r && n.set(r, u);
    const d = { method: o, signal: u.signal };
    i.detail.body !== void 0 && (d.body = i.detail.body), window.fetch(i.detail.url, d).then(function(h) {
      g && f && g.removeEventListener("abort", f), r && n.get(r) === u && n.delete(r), q(s, "ashlar-http:response", {
        ok: h.ok,
        status: h.status,
        response: h
      });
    }).catch(function(h) {
      g && f && g.removeEventListener("abort", f), r && n.get(r) === u && n.delete(r), !(h && h.name === "AbortError") && q(s, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: h
      });
    });
  }
  function c(i) {
    const s = i.detail || {};
    s.all ? window.Ashlar.http.cancelAll() : s.key ? window.Ashlar.http.cancelByKey(s.key) : s.url && window.Ashlar.http.cancel(s.url);
  }
  document.addEventListener("ashlar-http:request", l), document.addEventListener("ashlar-http:cancel", c), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(i) {
      let s = !1;
      return e.forEach(function(o, r) {
        r.endsWith(" " + i) && (o.abort(), e.delete(r), s = !0);
      }), s;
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
      return e.forEach(function(s, o) {
        const r = o.indexOf(" ");
        i.push({ method: o.slice(0, r), url: o.slice(r + 1) });
      }), n.forEach(function(s, o) {
        i.push({ key: o });
      }), i;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", l), document.removeEventListener("ashlar-http:cancel", c), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: Q, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = Y(n), l = /* @__PURE__ */ new Map();
  function c(i) {
    if (this.dom = i, X(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Ka(), this._held = !0;
    const s = this, o = this.url;
    let r = l.get(o);
    return r || (r = fetch(o).then(function(u) {
      if (!u.ok)
        throw new Error("HTTP error! status: " + u.status);
      return u.text();
    }).catch(function(u) {
      throw l.delete(o), u;
    }), l.set(o, r)), r.then(function(u) {
      if (s._destroyed) return;
      const g = document.createElement("template");
      g.innerHTML = u, s.dom.content.appendChild(g.content), q(s.dom, "ashlar-include:loaded", { target: s.dom, url: s.url }), s._held && (s._held = !1, Ue());
    }).catch(function(u) {
      s._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + s.url + ":", u), q(s.dom, "ashlar-include:error", { target: s.dom, url: s.url, error: u }), s._held && (s._held = !1, Ue()));
    }), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, Ue()), delete this.dom[e]);
  }, z(t, e, c, "ashlar-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-form", e = "ashlarForm";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-form": { type: "marker", description: "Identifies the form element as an enhanced ashlar-form" },
    "data-ashlar-form-action-edit": { prop: "_actionEdit", type: "string", read: Q, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ashlar-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, a = Y(n);
  function l(c) {
    this.dom = c, X(this, c, a), this._baseAction = c.getAttribute("action") || "";
    const i = this;
    function s() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let u = 0; u < r.length; u++)
        r[u].hasAttribute("data-ashlar-initial-value") || r[u].setAttribute("data-ashlar-initial-value", r[u].getAttribute("value") || "");
    }
    function o() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let u = 0; u < r.length; u++)
        r[u].value = r[u].getAttribute("data-ashlar-initial-value") || "";
    }
    return s(), this._onLnFill = function(r) {
      r.target === i.dom && (r.detail ? (s(), i.fill(r.detail), i._applyActionMode(r.detail)) : (i.dom.reset(), o()));
    }, this._onReset = function() {
      i._applyActionMode(null), o();
    }, c.addEventListener("ashlar-fill", this._onLnFill), c.addEventListener("reset", this._onReset), this;
  }
  l.prototype.fill = function(c) {
    const i = gn(this.dom, c);
    for (let s = 0; s < i.length; s++) {
      const o = i[s], r = o.tagName === "SELECT" || o.type === "checkbox" || o.type === "radio";
      o.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, l.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const c = this.dom.elements;
    for (let i = 0; i < c.length; i++) {
      const s = c[i], o = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(o ? "change" : "input", { bubbles: !0 }));
    }
  }, l.prototype._ensureMethodInput = function() {
    let c = this.dom.querySelector('input[name="_method"]');
    return c || (c = document.createElement("input"), c.type = "hidden", c.name = "_method", c.value = "", this.dom.appendChild(c)), c;
  }, l.prototype._applyActionMode = function(c) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const i = c && c.id != null && c.id !== "" ? c.id : null, s = this._ensureMethodInput();
    if (i !== null) {
      const o = this._actionEdit;
      o ? this.dom.setAttribute("action", o.replace(":id", encodeURIComponent(i))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(i)), s.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), s.value = "";
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, z(t, e, l, "ashlar-form", {
    attributes: n
  });
})();
const Kn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function jn(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function ii(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function si(t, e) {
  const n = [];
  if (t) {
    const a = Object.keys(Kn);
    for (let l = 0; l < a.length; l++) {
      const c = a[l], i = Kn[c];
      t[i] && n.push(c);
    }
  }
  if (e) {
    const a = Array.from(e);
    for (let l = 0; l < a.length; l++)
      a[l] && n.indexOf(a[l]) === -1 && n.push(a[l]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", l = "ashlar-validate-valid", c = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function s(o) {
    this.dom = o, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, u = o.tagName, g = o.type, f = u === "SELECT" || g === "checkbox" || g === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(h) {
      const w = h.detail && h.detail.error;
      if (!w) return;
      r._customErrors.add(w), r._touched = !0;
      const p = r._getErrorItems();
      if (p)
        for (let m = 0; m < p.length; m++)
          p[m].key === w && p[m].el.classList.remove("hidden");
      o.classList.remove(l), o.classList.add(c), o.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(h) {
      const w = h.detail && h.detail.error, p = r._getErrorItems();
      if (w) {
        if (r._customErrors.delete(w), p)
          for (let m = 0; m < p.length; m++)
            p[m].key === w && p[m].el.classList.add("hidden");
      } else {
        if (p)
          for (let m = 0; m < p.length; m++)
            r._customErrors.has(p[m].key) && p[m].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, f || o.addEventListener("input", this._onInput), o.addEventListener("change", this._onChange), o.addEventListener("ashlar-validate:set-custom", this._onSetCustom), o.addEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const d = o.form;
    return d && (d.hasAttribute("novalidate") || d.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(h) {
      r._touched = !0, !r.validate() && h.detail && h.detail.invalidFields && h.detail.invalidFields.push(r.dom);
    }, d.addEventListener("reset", this._onFormReset), d.addEventListener("ashlar-validate:request-validate", this._onValidateRequest), d._ashlarValidateGateBound || (d._ashlarValidateGateBound = !0, d.addEventListener("submit", function(h) {
      const w = { invalidFields: [] };
      q(d, "ashlar-validate:request-validate", w), w.invalidFields.length > 0 && (h.preventDefault(), w.invalidFields.sort((p, m) => p.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), w.invalidFields[0].focus());
    }))), ii(o) && (this._touched = !0, this.validate()), this;
  }
  s.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const o = this.dom.closest(":has(> [" + n + "])");
    if (o) {
      const r = o.querySelector("[" + n + "]");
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
  }, s.prototype.validate = function() {
    const o = this.dom, r = o.validity, u = jn(r, this._customErrors.size), g = si(r, this._customErrors), f = this._getErrorItems();
    if (f)
      for (let w = 0; w < f.length; w++) {
        const p = !g.includes(f[w].key);
        f[w].el.classList.contains("hidden") !== p && f[w].el.classList.toggle("hidden", p);
      }
    o.classList.contains(l) !== u && o.classList.toggle(l, u), o.classList.contains(c) === u && o.classList.toggle(c, !u);
    const d = u ? "false" : "true";
    return o.getAttribute("aria-invalid") !== d && o.setAttribute("aria-invalid", d), q(o, u ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: o, field: o.name, errors: g }), u;
  }, s.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(l) && this.dom.classList.remove(l), this.dom.classList.contains(c) && this.dom.classList.remove(c), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const o = this._getErrorItems();
    if (o)
      for (let r = 0; r < o.length; r++)
        o[r].el.classList.contains("hidden") || o[r].el.classList.add("hidden");
  }, Object.defineProperty(s.prototype, "isValid", {
    get: function() {
      return jn(this.dom.validity, this._customErrors.size);
    }
  }), s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const o = this.dom.form;
    o && (this._onFormReset && o.removeEventListener("reset", this._onFormReset), this._onValidateRequest && o.removeEventListener("ashlar-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(l, c), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, z(t, e, s, "ashlar-validate", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let l = null;
  const c = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(h) {
    return this.dom = h, s(h), this;
  }
  i.prototype.destroy = function() {
    u(this.dom);
  };
  function s(h) {
    const w = f(h);
    o(w.links), r(w.forms);
  }
  function o(h) {
    for (const w of h) {
      if (w[e + "Trigger"] || w.hostname && w.hostname !== window.location.hostname) continue;
      const p = w.getAttribute("href");
      if (p && p.includes("#")) continue;
      const m = function(A) {
        if (!hr(A, w)) return;
        const S = A.target.closest(a);
        if (S && S !== w && w.contains(S)) return;
        A.preventDefault();
        const C = w.getAttribute("href");
        C && g("GET", C, null, w);
      };
      w.addEventListener("click", m), w[e + "Trigger"] = m;
    }
  }
  function r(h) {
    for (const w of h) {
      if (w[e + "Trigger"]) continue;
      if (w.hasAttribute(n)) {
        w[e + "ScopeWarned"] || (w[e + "ScopeWarned"] = !0, j("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const p = function(m) {
        if (m.defaultPrevented) return;
        m.preventDefault();
        const A = w.method.toUpperCase(), S = w.action, C = new FormData(w);
        for (const I of w.querySelectorAll('button, input[type="submit"]'))
          I.disabled = !0;
        g(A, S, C, w, function() {
          for (const I of w.querySelectorAll('button, input[type="submit"]'))
            I.disabled = !1;
        });
      };
      w.addEventListener("submit", p), w[e + "Trigger"] = p;
    }
  }
  function u(h) {
    if (!h[e]) return;
    const w = f(h);
    for (const p of w.links)
      p[e + "Trigger"] && (p.removeEventListener("click", p[e + "Trigger"]), delete p[e + "Trigger"]);
    for (const p of w.forms)
      p[e + "Trigger"] && (p.removeEventListener("submit", p[e + "Trigger"]), delete p[e + "Trigger"]);
    delete h[e];
  }
  function g(h, w, p, m, A) {
    if (G(m, "ashlar-ajax:before-start", { method: h, url: w }).defaultPrevented) return;
    h === "GET" && l && l(), q(m, "ashlar-ajax:start", { method: h, url: w }), m.classList.add("ashlar-ajax--loading");
    const C = document.createElement("span");
    C.className = "ashlar-ajax-spinner", m.appendChild(C);
    function I() {
      m.classList.remove("ashlar-ajax--loading");
      const T = m.querySelector(".ashlar-ajax-spinner");
      T && T.remove(), A && A();
    }
    let b = w;
    const _ = document.querySelector('meta[name="csrf-token"]'), E = _ ? _.getAttribute("content") : null;
    p instanceof FormData && E && p.append("_token", E);
    const v = {
      method: h,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (v.headers["X-CSRF-TOKEN"] = E), h === "GET" && p) {
      const T = new URLSearchParams(p);
      b = w + (w.includes("?") ? "&" : "?") + T.toString();
    } else h !== "GET" && p && (v.body = p);
    let y = null;
    if (h === "GET") {
      const T = new AbortController();
      v.signal = T.signal, y = function() {
        l = null, T.abort(), I(), q(m, "ashlar-ajax:aborted", { method: h, url: b });
      }, l = y;
    }
    fetch(b, v).then(function(T) {
      const L = T.ok, k = T.status;
      return T.text().then(function(x) {
        let D = null, O = null;
        if (x && x.trim())
          try {
            D = JSON.parse(x);
          } catch (F) {
            O = F;
          }
        return { ok: L, status: k, data: D, parseError: O };
      });
    }).then(function(T) {
      y && l === y && (l = null);
      const L = T.status, k = T.data, x = T.parseError;
      if (T.ok && !x) {
        if (k && k.title && (document.title = k.title), k && k.content)
          for (const D in k.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = k.content[D]);
          }
        if (m.tagName === "A") {
          const D = m.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else m.tagName === "FORM" && m.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", b);
        q(m, "ashlar-ajax:success", { method: h, url: b, data: k });
      } else
        q(m, "ashlar-ajax:error", {
          method: h,
          url: b,
          status: L,
          data: k,
          error: x || null
        });
      I(), q(m, "ashlar-ajax:complete", { method: h, url: b });
    }).catch(function(T) {
      T && T.name === "AbortError" || (y && l === y && (l = null), q(m, "ashlar-ajax:error", { method: h, url: b, status: 0, data: null, error: T }), I(), q(m, "ashlar-ajax:complete", { method: h, url: b }));
    });
  }
  function f(h) {
    const w = { links: [], forms: [] };
    return h.tagName === "A" && h.getAttribute(t) !== "false" ? w.links.push(h) : h.tagName === "FORM" && h.getAttribute(t) !== "false" ? w.forms.push(h) : (w.links = Array.from(h.querySelectorAll('a:not([data-ashlar-ajax="false"])')), w.forms = Array.from(h.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), w;
  }
  const d = z(t, e, i, "ashlar-ajax", {
    attributes: c,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(h, w) {
      if (h.getAttribute(t) !== "false")
        for (const p of w.addedNodes)
          p.nodeType === 1 && s(p);
    }
  });
  d.destroy = u;
})();
function oi(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const l = n ? !a : !t.some((r) => r.match), c = [], i = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const u = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !u && r.targetEl && c.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || i.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  i.sort((r, u) => r.regionKey === "__primary__" ? -1 : u.regionKey === "__primary__" ? 1 : 0);
  const o = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: l, clears: c, swaps: i, owner: o };
}
function re(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function li(t, e) {
  const n = re(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function Wr(t, e) {
  const n = re(e);
  if (!n) return t || "/";
  const a = t || "/", l = a.indexOf("#"), c = l !== -1 ? a.slice(0, l) : a, i = l !== -1 ? a.slice(l) : "", s = c.indexOf("?"), o = s !== -1 ? c.slice(0, s) : c, r = s !== -1 ? c.slice(s) : "";
  let u;
  if (o === n)
    u = n + "/";
  else if (o.startsWith(n + "/"))
    u = o;
  else {
    const g = o.startsWith("/") ? o : "/" + o;
    u = g === "/" ? n + "/" : n + g;
  }
  return u + r + i;
}
function Vr(t, e) {
  if (typeof t != "string") return { ok: !1, reason: "unsafe" };
  const n = t.trim(), a = t.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!a) return { ok: !0, relativeUrl: "/" };
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(a)) {
    if (/^(?:mailto|tel):/i.test(a)) return { ok: !1, reason: "non-http" };
    if (!/^https?:/i.test(a)) return { ok: !1, reason: "unsafe" };
  }
  if (!e || e === "null")
    return /^https?:/i.test(a) || /^\/\//.test(a) ? { ok: !1, reason: "cross-origin" } : { ok: !0, relativeUrl: n.startsWith("/") ? n : "/" + n };
  try {
    const l = new URL(n, e);
    return l.origin === "null" || l.protocol !== "http:" && l.protocol !== "https:" ? { ok: !1, reason: "unsafe" } : l.origin !== e ? { ok: !1, reason: "cross-origin" } : { ok: !0, relativeUrl: l.pathname + l.search + l.hash };
  } catch {
    return { ok: !1, reason: "unsafe" };
  }
}
function ln() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return re(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return re(n.pathname);
    } catch {
      return re(e.getAttribute("href"));
    }
  return "";
}
const Gr = {
  navigate: function(t) {
    se(t, { historyAction: "push" });
  },
  replace: function(t) {
    se(t, { historyAction: "replace" });
  },
  base: function() {
    return ln();
  },
  toUrl: function(t) {
    return Wr(t, ln());
  },
  current: function() {
    return Le === null ? null : {
      path: Le,
      fullPath: Xr,
      base: Yr,
      params: Jr,
      query: Zr,
      route: ta,
      regions: Qr
    };
  }
}, Cn = "data-ashlar-route", $r = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = Gr);
function He(t) {
  ia(t), aa(t), pt.size > 0 && ra();
}
const ci = {
  "data-ashlar-route": { effect: He, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: He, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: He, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, pt = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new WeakMap();
let Qr = /* @__PURE__ */ new Map(), Wn = !1, Le = null, Xr = null, Yr = "", Jr = {}, Zr = {}, ta = null, cn = !1;
function Vn(t, e, n) {
  cn ? queueMicrotask(function() {
    q(t, e, n);
  }) : q(t, e, n);
}
function Ln(t) {
  try {
    const s = new URL(t, window.location.origin);
    t = s.pathname + s.search + s.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const l = {};
  if (a) {
    const s = new URLSearchParams(a);
    for (const [o, r] of s.entries())
      l[o] = r;
  }
  const c = ln();
  return { path: li(n, c), query: l, base: c };
}
function ea(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, l = Math.max(n.length, a.length);
  for (let c = 0; c < l; c++) {
    const i = n[c], s = a[c];
    if (i === void 0) return 1;
    if (s === void 0) return -1;
    if (i === "*") return 1;
    if (s === "*") return -1;
    const o = i.startsWith(":"), r = s.startsWith(":");
    if (o && !r) return 1;
    if (!o && r) return -1;
  }
  return 0;
}
function na(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const l = a.segments, c = {};
    let i = !0;
    if (!(n.length > l.length && l[l.length - 1] !== "*")) {
      for (let s = 0; s < l.length; s++) {
        const o = l[s], r = n[s];
        if (o === "*") {
          c.wildcard = n.slice(s).join("/");
          break;
        }
        if (r === void 0) {
          i = !1;
          break;
        }
        if (o.startsWith(":"))
          c[o.slice(1)] = decodeURIComponent(r);
        else if (o !== r) {
          i = !1;
          break;
        }
      }
      if (i && (l.indexOf("*") !== -1 || n.length <= l.length))
        return { route: a, params: c };
    }
  }
  return null;
}
function dn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const l = document.getElementById(t);
    return !l && n && j(`[ashlar-router] Explicit target element #${t} not found in DOM`), l;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && j("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function Gn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const l of n)
    for (const c of Object.keys(l))
      if (c.startsWith("ashlar") && l[c] && typeof l[c].destroy == "function")
        try {
          l[c].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${c} on element:`, l, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const l of a) {
    const c = l.ashlarPopover;
    if (c && c.trigger && t.contains(c.trigger))
      try {
        c.destroy();
      } catch (i) {
        console.error("[ashlar-router] Error destroying open popover:", i);
      }
  }
}
function se(t, e = {}) {
  if (typeof t != "string" || !Nt(t, "href")) {
    j("[ashlar-router] Refusing unsafe navigation URL:", t);
    return;
  }
  const n = typeof window < "u" && window.location ? window.location.origin : "", a = Vr(t, n);
  if (!a.ok) {
    const m = a.reason === "cross-origin" ? "cross-origin" : a.reason === "non-http" ? "non-HTTP" : "unsafe";
    j(`[ashlar-router] Refusing ${m} navigation URL:`, t);
    return;
  }
  const { path: l, query: c, base: i } = Ln(a.relativeUrl), s = Wr(a.relativeUrl, i), o = /* @__PURE__ */ new Map();
  for (const [m, A] of pt)
    o.set(m, na(l, A.sorted));
  const r = o.get("__primary__") || null, u = dn("__primary__", { warn: !!r }), g = pt.has("__primary__"), f = [];
  for (const [m, A] of o) {
    const S = m === "__primary__" ? u : dn(m, { warn: !1 }), C = !S && !!(r && r.route && r.route.templateNode && r.route.templateNode.content && r.route.templateNode.content.querySelector("#" + CSS.escape(m)));
    !S && !C && A && j(`[ashlar-router] Explicit target element #${m} not found in DOM`), f.push({
      regionKey: m,
      match: A,
      targetEl: S,
      isPending: C,
      hasKeep: !!S && S.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!S && S.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!S && S.children.length > 0,
      mountedTemplate: S && ze.get(S) || null
    });
  }
  const d = oi(f, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: g,
    primaryMatch: r
  });
  if (d.notFound) {
    Vn(document.body, "ashlar-router:not-found", { path: l });
    return;
  }
  if (G(u || document.body, "ashlar-router:before-navigate", {
    from: Le,
    to: s,
    path: l,
    params: r ? r.params : {},
    query: c
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", s) : e.historyAction === "replace" && window.history.replaceState(null, "", s);
  const w = function() {
    for (const m of d.clears)
      Gn(m.targetEl), m.targetEl.replaceChildren(), ze.delete(m.targetEl);
    for (const m of d.swaps) {
      if ((m.isPending || !m.targetEl || !document.contains(m.targetEl)) && (m.targetEl = m.regionKey === "__primary__" ? u : document.getElementById(m.regionKey)), !m.targetEl) {
        j(`[ashlar-router] Target element #${m.regionKey} could not be resolved`);
        continue;
      }
      if (m.skipMount || (Gn(m.targetEl), m.targetEl.replaceChildren(m.match.route.templateNode.content.cloneNode(!0))), ze.set(m.targetEl, m.match.route.templateNode), d.owner && m.regionKey === d.owner.regionKey) {
        if (m.match.route.title) {
          let A = m.match.route.title;
          if (m.match.params)
            for (const [S, C] of Object.entries(m.match.params))
              A = A.replace(new RegExp("\\{\\{\\s*" + S + "\\s*\\}\\}", "g"), C);
          document.title = A;
        }
        if (!e.isHydration) {
          m.targetEl.hasAttribute("tabindex") || m.targetEl.setAttribute("tabindex", "-1");
          const A = m.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          A ? (A.setAttribute("tabindex", "-1"), A.focus()) : m.targetEl.focus(), m.regionKey === "__primary__" && m.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Vn(m.targetEl, "ashlar-router:navigated", {
        path: l,
        fullPath: s,
        base: i,
        params: m.match.params,
        query: c,
        route: m.match.route,
        target: m.targetEl,
        region: m.regionKey,
        isHydration: !!e.isHydration
      });
    }
    Le = l, Xr = s, Yr = i, Zr = c, ta = r ? r.route : null, Jr = r ? r.params : {}, Qr = new Map(
      Array.from(o.entries()).map(([m, A]) => [m, A ? { route: A.route, params: A.params } : null])
    );
  }, p = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !p ? document.startViewTransition(w) : w();
}
function di(t) {
  const e = t.target.closest("a");
  if (!e || !hr(t, e)) return;
  const n = e.getAttribute("href"), a = typeof window < "u" && window.location ? window.location.origin : "", l = Vr(n, a);
  if (!l.ok) return;
  const { path: c } = Ln(l.relativeUrl);
  for (const i of pt.values())
    if (na(c, i.sorted)) {
      t.preventDefault(), se(l.relativeUrl, { historyAction: "push" });
      return;
    }
}
function ui(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let l = 0; l < n.length; l++) {
    const c = n[l];
    if (t[c] !== e[c]) return !1;
  }
  return !0;
}
function hi() {
  const t = window.location.pathname + window.location.search, e = Gr.current();
  if (e && e.path != null) {
    const n = Ln(t);
    if (e.path === n.path && ui(e.query, n.query))
      return;
  }
  se(t, { historyAction: "skip" });
}
function ra() {
  Wn || (Wn = !0, mt(function() {
    document.addEventListener("click", di), window.addEventListener("popstate", hi), cn = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    se(t, { historyAction: "replace", isHydration: !0 }), cn = !1;
  }, "ashlar-router"));
}
function aa(t) {
  const e = t.getAttribute(Cn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    j(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const a = n || "__primary__";
  pt.has(a) || pt.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const l = pt.get(a);
  if (l.routes.has(e)) {
    j(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const c = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), s = {
    pattern: e,
    segments: i,
    target: n,
    title: c,
    templateNode: t
  }, o = dn(a);
  o && o.contains(t) && j(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), l.routes.set(e, s), l.sorted = Array.from(l.routes.values()).sort(ea);
}
function ia(t) {
  const e = t.getAttribute(Cn);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", l = pt.get(a);
  l && (l.routes.delete(e), l.sorted = Array.from(l.routes.values()).sort(ea), l.routes.size === 0 && pt.delete(a));
}
function sa(t) {
  return this.dom = t, aa(t), this;
}
sa.prototype.destroy = function() {
  ia(this.dom), delete this.dom[$r];
};
z(Cn, $r, sa, "ashlar-router", {
  attributes: ci,
  onInit: function() {
    pt.size > 0 && ra();
  }
});
(function() {
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", a = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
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
  }, c = /* @__PURE__ */ new Set();
  let i = null;
  function s() {
    i || (i = function(g) {
      if (Dt(g)) return;
      const f = g.target.closest("[" + n + "]");
      if (!f || pn(f)) return;
      const d = f.getAttribute(n);
      if (!d) return;
      const h = document.getElementById(d);
      !h || !h[e] || (g.preventDefault(), f.hasAttribute("data-ashlar-modal-mode") ? h.setAttribute("data-ashlar-modal-mode", f.getAttribute("data-ashlar-modal-mode")) : h.hasAttribute("data-ashlar-modal-mode") && h.setAttribute("data-ashlar-modal-mode", "new"), h.setAttribute(t, "open"));
    }, document.addEventListener("click", i));
  }
  function o() {
    c.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function r(g) {
    this.dom = g, this.isOpen = g.getAttribute(t) === "open";
    const f = this;
    return this._onRequestOpen = function() {
      f.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      f.dom.setAttribute(t, "close");
    }, this._onCancel = function(d) {
      d.preventDefault(), f.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !f.isOpen || f.dom.getAttribute(t) !== "open" || f.dom.open || (f._isNativeClosing = !0, f.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(d) {
      const h = d.target.closest("[" + a + "]");
      h && f.dom.contains(h) && (d.preventDefault(), f.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), c.add(this), s(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), q(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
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
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), c.delete(this), o(), this.isOpen) {
        const g = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(d) {
            return d !== g;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function u(g) {
    const f = g[e];
    if (!f) return;
    const d = !!f._isNativeClosing;
    f._isNativeClosing = !1;
    const w = g.getAttribute(t) === "open";
    if (w === f.isOpen) {
      w && g.isConnected && !g.open && typeof g.showModal == "function" && g.showModal();
      return;
    }
    if (w) {
      if (G(g, "ashlar-modal:before-open", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "close");
        return;
      }
      f.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof g.showModal == "function" && g.showModal();
      const m = g.querySelector("[autofocus]");
      if (m && ee(m))
        m.focus();
      else {
        const A = g.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(A, ee);
        if (S) S.focus();
        else {
          const C = g.querySelectorAll("a[href], button:not([disabled])"), I = Array.prototype.find.call(C, ee);
          I && I.focus();
        }
      }
      q(g, "ashlar-modal:open", { modalId: g.id, target: g });
    } else {
      if (!d && G(g, "ashlar-modal:before-close", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "open");
        return;
      }
      f.isOpen = !1, g.hasAttribute("data-ashlar-modal-mode") && g.setAttribute("data-ashlar-modal-mode", "new"), typeof g.close == "function" && g.open && g.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), q(g, "ashlar-modal:close", { modalId: g.id, target: g });
    }
  }
  z(t, e, r, "ashlar-modal", {
    attributes: l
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
    const g = u.getAttribute("href"), f = It(g);
    for (const d in f) {
      const h = document.getElementById(d);
      if (h && h.ashlarModal) {
        if (!Sn(r)) return;
        ft(d, f[d]), h.ashlarModal.isOpen || q(h, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && q(r, "ashlar-modal:request-open", {});
  }
  function l(r) {
    if (!r || !r.id || !location.hash) return;
    const u = It(location.hash);
    r.id in u && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in It(location.hash) && a(r);
    }));
  }
  function c() {
    const r = location.hash;
    if (!r) return;
    const u = It(r);
    for (const g in u) {
      const f = document.getElementById(g);
      f && l(f);
    }
  }
  function i(r) {
    const u = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let f = 0; f < u.length; f++) {
      const d = u[f];
      r && r.contains(d) || d.querySelector('[data-ashlar-toggle="open"]') && d.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const g = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let f = 0; f < g.length; f++) {
      const d = g[f];
      r && r.contains(d) || d.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function s() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let u = 0; u < r.length; u++) {
      const g = r[u], f = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(g.id) : g.id;
      (g.classList.contains("app-sidebar") || g.parentElement && g.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + f + '"][data-ashlar-toggle-action="close"]')) && g.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", c), document.addEventListener("ashlar-router:navigated", function(r) {
    c(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && s());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), De({
    query: "[data-ashlar-modal]",
    onInit: l
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const u = r.target;
    u && u.id && lt(u.id) !== null && ft(u.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const g = (r.detail || {}).data;
    if (g && g.message) {
      const d = g.message;
      q(window, "ashlar-toast:enqueue", {
        type: d.type || "success",
        title: d.title || "",
        message: typeof d == "string" ? d : d.body || ""
      });
    }
    const f = r.target.closest("[data-ashlar-modal]");
    f && f.ashlarModal && (f.id && lt(f.id) !== null && ft(f.id, null), q(f, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const g = (r.detail || {}).data;
    if (g && g.message) {
      const f = g.message;
      q(window, "ashlar-toast:enqueue", {
        type: f.type || "error",
        title: f.title || "",
        message: typeof f == "string" ? f : f.body || ""
      });
    }
  }), document.addEventListener("ashlar-upload:error", function(r) {
    const u = r.detail || {};
    u.message && q(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: u.message
    });
  });
  function o(r) {
    return this.dom = r, this;
  }
  o.prototype.destroy = function() {
    delete this.dom[e];
  }, z(t, e, o, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: c
  });
})();
function fi(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, a = 0;
  for (let l = 0; l < t.length && n > 0; l++)
    a = l + 1, /[0-9]/.test(t[l]) && n--;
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
  }, l = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), c = /* @__PURE__ */ new Set();
  let i = !1;
  function s() {
    Gt(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      c.forEach(function(u) {
        u.isTextElement ? u._formatTextContent() : isNaN(u.value) || u._displayFormatted(u.value);
      });
    }));
  }
  function o(u) {
    if (u[e]) return u[e];
    u[e] = this, this.dom = u;
    const g = this;
    if (c.add(this), s(), u.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(h) {
        h.target === u && (g._animating = !0);
      }, this._onCountDone = function(h) {
        h.target === u && (g._animating = !1, g._formatTextContent());
      }, u.addEventListener("ashlar-count:start", this._onCountStart), u.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const f = document.createElement("input");
    f.type = "hidden", f.name = u.name, u.removeAttribute("name"), u.hasAttribute("data-ashlar-fill-as") && f.setAttribute("data-ashlar-fill-as", u.getAttribute("data-ashlar-fill-as")), u.type = "text", u.setAttribute("inputmode", "decimal"), u.insertAdjacentElement("afterend", f), this._hidden = f, Object.defineProperty(f, "value", {
      get: function() {
        return l.get.call(f);
      },
      set: function(h) {
        if (l.set.call(f, h), h !== "" && !isNaN(parseFloat(h))) {
          const w = g.dom.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(nt(parseFloat(h), Z(g.dom), { maxDecimals: w }));
        } else
          g._setDisplayRaw("");
        g.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), _n(u, l, {
      get: function() {
        return l.get.call(u);
      },
      set: function(h) {
        if (h === "") {
          g._setDisplayRaw(""), g._setHiddenRaw(""), u.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const w = typeof h == "number" ? h : parseFloat(String(h));
        if (isNaN(w))
          g._setDisplayRaw(String(h)), g._setHiddenRaw("");
        else {
          g._setHiddenRaw(w);
          const p = u.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(nt(w, Z(u), { maxDecimals: p }));
        }
        u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      g._handleInput();
    }, u.addEventListener("input", this._onInput), this._onKeyDown = function(h) {
      if (h.key !== "Backspace") return;
      const w = u.selectionStart, p = u.selectionEnd;
      if (w !== p || w === 0) return;
      const m = ie(Z(u)), A = l.get.call(u), S = A[w - 1];
      if (S === m.groupSep || /\s/.test(S)) {
        h.preventDefault();
        const C = w - 2 >= 0 ? w - 2 : 0, I = A.slice(0, C) + A.slice(w);
        l.set.call(u, I), u.setSelectionRange(C, C), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, u.addEventListener("keydown", this._onKeyDown), this._onPaste = function(h) {
      h.preventDefault();
      const w = (h.clipboardData || window.clipboardData).getData("text"), p = Ja(w, Z(u));
      g.value = isNaN(p) ? NaN : p;
    }, u.addEventListener("paste", this._onPaste);
    const d = u.value;
    if (d !== "") {
      const h = parseFloat(d);
      if (!isNaN(h)) {
        const w = u.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(h), this._setDisplayRaw(nt(h, Z(u), { maxDecimals: w })), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return u.form && (this._onFormReset = function() {
      setTimeout(function() {
        const h = u.defaultValue;
        if (h !== "") {
          const w = parseFloat(h);
          if (!isNaN(w)) {
            const p = u.getAttribute("data-ashlar-number-decimals");
            g._setHiddenRaw(w), g._setDisplayRaw(nt(w, Z(u), { maxDecimals: p })), u.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        g._setHiddenRaw(""), g._setDisplayRaw(""), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, u.form.addEventListener("reset", this._onFormReset)), this;
  }
  o.prototype._initTextElement = function() {
    const u = this.dom;
    let g = u.getAttribute("data-ashlar-value"), f = u.getAttribute("data-ashlar-number");
    const d = f !== null && f !== "" && f !== "true", h = this._autoValue && g !== null && g === this._mirrorValue;
    h && (d || u.textContent !== this._formattedText) && (g = null);
    let w = null;
    const p = u.tagName === "DATA" ? u.getAttribute("value") : null;
    g !== null && g !== "" ? w = g : p !== null && p !== "" ? w = p : d ? w = f : w = u.textContent.trim();
    const m = parseFloat(w);
    if (isNaN(m))
      this._rawValue = null;
    else {
      if (this._rawValue = m, !u.hasAttribute("data-ashlar-value") || h) {
        const A = String(m);
        this._autoValue = !0, this._mirrorValue = A, u.getAttribute("data-ashlar-value") !== A && u.setAttribute("data-ashlar-value", A);
      }
      this._formatTextContent();
    }
  }, o.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const u = this.dom.getAttribute("data-ashlar-number-decimals"), g = nt(this._rawValue, Z(this.dom), { maxDecimals: u });
      this._formattedText = g, this.dom.textContent !== g && (this.dom.textContent = g);
    }
  }, o.prototype._handleInput = function() {
    const u = this.dom, g = l.get.call(u);
    if (g === "") {
      this._setHiddenRaw(""), q(u, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (g === "-") {
      this._setHiddenRaw(""), q(u, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const f = u.selectionStart;
    let d = 0;
    for (let v = 0; v < f; v++)
      /[0-9]/.test(g[v]) && d++;
    const h = Z(u), w = ie(h);
    let p = g, m = Tn(g, w.groupSep, w.decimalSep), A = parseFloat(m);
    if (isNaN(A)) {
      this._setHiddenRaw(""), q(u, "ashlar-number:input", { value: NaN, formatted: g });
      return;
    }
    const S = u.getAttribute("data-ashlar-number-decimals"), C = m.indexOf(".");
    if (S !== null && C !== -1) {
      const v = parseInt(S, 10), y = m.slice(C + 1);
      if (v === 0)
        m = m.slice(0, C), p = p.split(w.decimalSep)[0], A = parseFloat(m), this._setDisplayRaw(p);
      else if (y.length > v) {
        m = m.slice(0, C + 1 + v);
        const T = p.split(w.decimalSep);
        p = T[0] + w.decimalSep + T[1].slice(0, v), A = parseFloat(m), this._setDisplayRaw(p);
      }
    }
    const I = u.getAttribute("data-ashlar-number-max");
    if (I !== null && A > parseFloat(I)) {
      const v = parseFloat(I), y = nt(v, h, { maxDecimals: S });
      this._setDisplayRaw(y), this._setHiddenRaw(v), u.setSelectionRange(y.length, y.length), q(u, "ashlar-number:input", { value: v, formatted: y });
      return;
    }
    if (p.endsWith(w.decimalSep) || w.decimalSep !== "." && p.endsWith(".")) {
      this._setHiddenRaw(A), q(u, "ashlar-number:input", { value: A, formatted: p });
      return;
    }
    const b = m.indexOf(".");
    if (b !== -1 && m.slice(b + 1).endsWith("0")) {
      this._setHiddenRaw(A), q(u, "ashlar-number:input", { value: A, formatted: p });
      return;
    }
    let _;
    if (S !== null)
      _ = nt(A, h, { maxDecimals: S });
    else {
      const v = b !== -1 ? m.slice(b + 1).length : 0;
      _ = nt(A, h, { userDecimals: v });
    }
    this._setDisplayRaw(_);
    const E = fi(_, d);
    u.setSelectionRange(E, E), this._setHiddenRaw(A), q(u, "ashlar-number:input", { value: A, formatted: _ });
  }, o.prototype._setHiddenRaw = function(u) {
    this._hidden && l.set.call(this._hidden, String(u));
  }, o.prototype._setDisplayRaw = function(u) {
    this.isTextElement ? this.dom.textContent = String(u) : l.set.call(this.dom, String(u));
  }, o.prototype._displayFormatted = function(u) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const g = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(u, Z(this.dom), { maxDecimals: g }));
    }
  }, Object.defineProperty(o.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const u = l.get.call(this._hidden);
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
      const f = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(g, Z(this.dom), { maxDecimals: f })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(o.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : l.get.call(this.dom);
    }
  }), o.prototype.destroy = function() {
    this.dom[e] && (c.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(u) {
    const g = u[e];
    !g || !g.isTextElement || g._animating || u.textContent !== g._formattedText && (g._autoValue && u.removeAttribute("data-ashlar-value"), g._initTextElement());
  }
  z(t, e, o, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const un = /^(short|medium|long)(\s+datetime)?$/, pi = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function mi(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(un) ? pi[t.trim()] : null;
}
function Yt(t) {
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
  const l = [];
  for (let r = 0; r < 3; r++) {
    const u = parseInt(a[r], 10);
    if (isNaN(u)) return null;
    l.push(u);
  }
  let c, i, s;
  n === "." ? (c = l[0], i = l[1], s = l[2]) : n === "/" ? (i = l[0], c = l[1], s = l[2]) : a[0].length === 4 ? (s = l[0], i = l[1], c = l[2]) : (c = l[0], i = l[1], s = l[2]), s < 100 && (s += s < 50 ? 2e3 : 1900);
  const o = new Date(s, i - 1, c);
  return o.getFullYear() !== s || o.getMonth() !== i - 1 || o.getDate() !== c ? null : o;
}
function Ke(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const l = t.getDate(), c = t.getMonth(), i = t.getFullYear(), s = t.getHours(), o = t.getMinutes();
  let r, u;
  const g = (n || "").toLowerCase().split("-")[0];
  let f = !1;
  try {
    const w = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    f = !!(a && w !== g);
  } catch {
    f = !!a;
  }
  if (f && a && a.monthsLong)
    r = a.monthsLong[c];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(c + 1);
    }
  if (f && a && a.monthsShort)
    u = a.monthsShort[c];
  else
    try {
      u = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      u = String(c + 1);
    }
  const d = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: u,
    MM: String(c + 1).padStart(2, "0"),
    M: String(c + 1),
    dd: String(l).padStart(2, "0"),
    d: String(l),
    HH: String(s).padStart(2, "0"),
    mm: String(o).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(h) {
    return d[h] !== void 0 ? d[h] : h;
  });
}
function fe(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const l = mi(e);
  if (l)
    try {
      const c = new Intl.DateTimeFormat(n, l), i = (n || "").toLowerCase().split("-")[0], s = c.resolvedOptions().locale.toLowerCase().split("-")[0];
      return a && s !== i ? Ke(t, "dd.MM.yyyy", n, a) : c.format(t);
    } catch {
      return Ke(t, "dd.MM.yyyy", n, a);
    }
  return Ke(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(d) {
    const h = d[e];
    if (h) {
      if (h.isTextElement)
        h._initTextElement();
      else if (h.value) {
        const w = at(h.value);
        w && h._displayFormatted(w);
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
  }, l = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function c(d, h, w) {
    q(d.dom, "ashlar-date:change", {
      value: h,
      formatted: d.dom.value,
      date: w
    }), d.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function i(d, h, w, p) {
    d._setHiddenRaw(h), l.set.call(d._picker, h), d._lastISO = h, p !== void 0 ? (d._isFormatting = !0, d.dom.value = p, d._isFormatting = !1) : w && d._displayFormatted(w), c(d, h, w);
  }
  function s(d) {
    d._setHiddenRaw(""), l.set.call(d._picker, ""), d._isFormatting = !0, d.dom.value = "", d._isFormatting = !1, d._lastISO = "", c(d, "", null);
  }
  const o = /* @__PURE__ */ new Set();
  let r = !1;
  function u() {
    Gt(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      o.forEach(function(d) {
        if (d.isTextElement)
          d._formatTextContent();
        else if (d.value) {
          const h = at(d.value);
          h && d._displayFormatted(h);
        }
      });
    }));
  }
  function g(d) {
    if (d[e]) return d[e];
    d[e] = this, this.dom = d;
    const h = this;
    if (o.add(this), u(), d.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const w = d.value, p = d.name, m = d.parentNode;
    if (m) {
      const _ = m.querySelectorAll("[data-ashlar-date-dict]");
      for (let E = 0; E < _.length; E++) {
        const v = _[E].getAttribute("data-ashlar-date-dict");
        if (v) {
          const y = wn(_[E], "data-ashlar-date-dict-key");
          y["months-long"] && (y.monthsLong = y["months-long"].split(",").map((T) => T.trim())), y["months-short"] && (y.monthsShort = y["months-short"].split(",").map((T) => T.trim())), _r(v, y);
        }
      }
    }
    const A = document.createElement("span");
    A.setAttribute("data-ashlar-date-field", ""), d.parentNode.insertBefore(A, d), A.appendChild(d), this._wrapper = A;
    const S = document.createElement("input");
    S.type = "hidden", S.name = p, d.removeAttribute("name"), d.hasAttribute("data-ashlar-fill-as") && S.setAttribute("data-ashlar-fill-as", d.getAttribute("data-ashlar-fill-as")), d.insertAdjacentElement("afterend", S), this._hidden = S;
    const C = document.createElement("input");
    C.type = "date", C.tabIndex = -1, C.setAttribute("tabindex", "-1"), C.setAttribute("aria-hidden", "true"), C.setAttribute("aria-label", d.getAttribute("data-ashlar-date-label") || "Date picker"), C.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", C), this._picker = C, d.type = "text";
    const I = document.createElement("button");
    I.type = "button", I.setAttribute("aria-label", d.getAttribute("data-ashlar-date-label") || "Open date picker"), I.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', C.insertAdjacentElement("afterend", I), this._btn = I, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return l.get.call(S);
      },
      set: function(_) {
        if (l.set.call(S, _), _ && _ !== "") {
          const E = at(_);
          E && i(h, _, E);
        } else _ === "" && s(h);
      }
    }), _n(d, l, {
      get: function() {
        return l.get.call(d);
      },
      set: function(_, E) {
        if (h._isFormatting) {
          E(_);
          return;
        }
        if (!_ || _ === "") {
          E(""), s(h);
          return;
        }
        const v = at(_) || Yt(_);
        if (v) {
          const y = Ut(v), T = d.getAttribute(t) || "", L = Z(d), k = xt(L), x = fe(v, T, L, k);
          E(x), i(h, y, v, x);
        } else
          E(String(_)), s(h);
      }
    }), this._onPickerChange = function() {
      const _ = C.value;
      if (_) {
        const E = at(_);
        E && i(h, _, E);
      } else
        s(h);
    }, C.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const _ = h.dom.value.trim();
      if (_ === "") {
        h._lastISO !== "" && s(h);
        return;
      }
      if (h._lastISO) {
        const v = at(h._lastISO);
        if (v) {
          const y = h.dom.getAttribute(t) || "", T = Z(h.dom), L = xt(T);
          if (_ === fe(v, y, T, L)) return;
        }
      }
      const E = Yt(_);
      if (E) {
        const v = Ut(E);
        i(h, v, E);
      } else if (h._lastISO) {
        const v = at(h._lastISO);
        v && h._displayFormatted(v);
      } else
        h.dom.value = "";
    }, d.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      h._openPicker();
    }, I.addEventListener("click", this._onBtnClick);
    const b = d.form;
    if (b && (this._form = b, this._onFormReset = function() {
      setTimeout(function() {
        const _ = h.dom.value;
        if (_) {
          const E = at(_) || Yt(_);
          if (E) {
            const v = Ut(E);
            i(h, v, E);
            return;
          }
        }
        s(h);
      }, 0);
    }, b.addEventListener("reset", this._onFormReset)), w && w !== "") {
      const _ = at(w);
      _ && i(h, w, _);
    }
    return this;
  }
  g.prototype._initTextElement = function() {
    const d = this.dom;
    let h = d.getAttribute("data-ashlar-value");
    const w = d.getAttribute("data-ashlar-date"), p = d.getAttribute("datetime");
    let m = null;
    p !== null && p !== "" ? m = p : w !== null && w !== "" && w !== "true" && !un.test(w) && (m = w);
    const A = this._autoValue && h !== null && h === this._mirrorValue;
    A && (m !== null || d.textContent !== this._formattedText) && (h = null);
    let S = null;
    d.tagName === "TIME" && p !== null && p !== "" ? S = p : h !== null && h !== "" ? S = h : m !== null ? S = m : S = d.textContent.trim();
    const C = at(S) || Yt(S);
    if (C && !isNaN(C.getTime())) {
      const I = Ut(C);
      this._rawValue = I, d.tagName !== "TIME" && (!d.hasAttribute("data-ashlar-value") || A) && (this._autoValue = !0, this._mirrorValue = I, d.getAttribute("data-ashlar-value") !== I && d.setAttribute("data-ashlar-value", I)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, g.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const d = at(this._rawValue);
      if (d) {
        let w = this.dom.getAttribute("data-ashlar-date-format");
        if (!w) {
          const S = this.dom.getAttribute("data-ashlar-date");
          S && un.test(S) && (w = S);
        }
        const p = Z(this.dom), m = xt(p), A = fe(d, w || "medium", p, m);
        this._formattedText = A, this.dom.textContent !== A && (this.dom.textContent = A);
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
  }, g.prototype._setHiddenRaw = function(d) {
    l.set.call(this._hidden, d);
  }, g.prototype._displayFormatted = function(d) {
    const h = this.dom.getAttribute(t) || "", w = Z(this.dom), p = xt(w);
    this._isFormatting = !0, this.dom.value = fe(d, h, w, p), this._isFormatting = !1;
  }, Object.defineProperty(g.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : l.get.call(this._hidden);
    },
    set: function(d) {
      if (this.isTextElement) {
        if (!d || d === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const w = at(d) || Yt(d);
        if (!w) return;
        const p = Ut(w);
        this._rawValue = p, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", p) : this.dom.setAttribute("data-ashlar-value", p), this._formatTextContent();
        return;
      }
      if (!d || d === "") {
        s(this);
        return;
      }
      const h = at(d);
      h && i(this, d, h);
    }
  }), Object.defineProperty(g.prototype, "date", {
    get: function() {
      const d = this.value;
      return d ? at(d) : null;
    },
    set: function(d) {
      if (!d || !(d instanceof Date) || isNaN(d.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ut(d);
    }
  }), Object.defineProperty(g.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (o.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const d = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", d && (this.dom.value = d), delete this.dom[e];
  };
  function f(d) {
    const h = d[e];
    !h || !h.isTextElement || d.textContent !== h._formattedText && (h._autoValue && d.removeAttribute("data-ashlar-value"), h._initTextElement());
  }
  z(t, e, g, "ashlar-date", {
    attributes: a,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: f
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: i, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: kt, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = Y(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const s = history.pushState;
    history.pushState = function() {
      s.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    };
    const o = history.replaceState;
    history.replaceState = function() {
      o.apply(history, arguments);
      for (const r of history._ashlarNavCallbacks)
        r();
    }, history._ashlarNavPatched = !0;
  }
  function l(s) {
    return this.dom = s, X(this, s, a), this.activeClass = s.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  l.prototype.update = function() {
    if (!this.activeClass || G(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const o = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, u = c(r), g = [];
    for (const f of o) {
      const d = f.getAttribute("href");
      if (!d || d === "#" || d.startsWith("#") || d.startsWith("javascript:") || d.startsWith("mailto:") || d.startsWith("tel:")) {
        f.classList.remove(this.activeClass), f.removeAttribute("aria-current");
        continue;
      }
      if (f.hostname && f.hostname !== window.location.hostname) {
        f.classList.remove(this.activeClass), f.removeAttribute("aria-current");
        continue;
      }
      const h = c(d), w = h === u, p = !this.exact && h !== "/" && u.startsWith(h + "/");
      w || p ? (f.classList.add(this.activeClass), f.setAttribute("aria-current", "page"), g.push(f)) : (f.classList.remove(this.activeClass), f.removeAttribute("aria-current"));
    }
    q(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: g });
  }, l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const s = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    s !== -1 && history._ashlarNavCallbacks.splice(s, 1), delete this.dom[e];
  };
  function c(s) {
    try {
      return new URL(s, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return s.replace(/\/$/, "") || "/";
    }
  }
  function i(s, o) {
    const r = s[e];
    if (r) {
      if (o === t) {
        if (!s.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const u = r.activeClass, g = s.getAttribute(t) || "active";
        if (u !== g) {
          const f = s.querySelectorAll("a");
          for (const d of f)
            u && d.classList.remove(u);
          r.activeClass = g;
        }
      }
      r.update();
    }
  }
  z(t, e, l, "ashlar-nav", {
    attributes: n,
    onSubtreeChange: function(s) {
      s[e] && s[e].update();
    }
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._persistBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._persistBound = !0);
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(i, s) {
    const o = i.getAttribute("data-ashlar-persist"), r = o !== null && o !== "" ? o : i.id;
    return r ? i.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + s : "ashlar:" + r + ":" + s : (j('[ashlar-persist] Element requires id or data-ashlar-persist="key"', i), null);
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
  const l = /* @__PURE__ */ new Set();
  function c(i, s) {
    const o = window.Ashlar && window.Ashlar._attrRegistry, r = o && o.persist || [];
    let u = null;
    for (let h = 0; h < r.length; h++)
      if (r[h].selector === s) {
        u = r[h];
        break;
      }
    if (!u) return;
    const g = u.persist;
    if (l.has(g.attr) || (l.add(g.attr), $t([g.attr], function(h, w) {
      if (!h.hasAttribute("data-ashlar-persist") || g.hashActive && g.hashActive(h)) return;
      const p = e(h, w);
      if (!p || !a()) return;
      const m = h.getAttribute(w);
      try {
        m === null ? localStorage.removeItem(p) : localStorage.setItem(p, m);
      } catch {
      }
    })), g.hashActive && g.hashActive(i)) return;
    const f = e(i, g.attr);
    if (!f || !a()) return;
    const d = localStorage.getItem(f);
    d !== null && i.setAttribute(g.attr, d);
  }
  ka(c);
})();
function $n(t, e, n, a) {
  const l = (t || "").toLowerCase().trim();
  if (l) return l;
  if ((e || "").toUpperCase() !== "A") return "";
  const c = n || "";
  if (!c.startsWith("#")) return "";
  const i = c.slice(1);
  if (!i) return "";
  const s = i.split("&"), o = (a || "").toLowerCase().trim();
  if (o)
    for (const g of s) {
      const f = g.indexOf(":");
      if (f > 0 && g.slice(0, f).toLowerCase().trim() === o)
        return g.slice(f + 1).toLowerCase().trim();
    }
  const r = s[s.length - 1] || "", u = r.indexOf(":");
  return (u > 0 ? r.slice(u + 1) : r).toLowerCase().trim();
}
function Qn(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (c) => (c.tagName || "").toUpperCase() === "A" && (c.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, l = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !l ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!l,
    warning: null
  };
}
function Xn(t, e, n) {
  const a = (t || "").toLowerCase().trim();
  return a && Array.isArray(e) && e.includes(a) ? a : (n || "").toLowerCase().trim();
}
(function() {
  const t = "data-ashlar-tabs", e = "ashlarTabs";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(o) {
    const r = o.getAttribute("data-ashlar-tabs-active");
    o[e] && o[e]._applyActive(r);
  }
  function a(o, r) {
    return (o.getAttribute(r) || o.id || "").toLowerCase().trim();
  }
  const l = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: kt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, c = Y(l);
  function i(o) {
    return this.dom = o, X(this, o, c), this.activeKey = null, s.call(this), this;
  }
  function s() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const o = this.tabs.map((g) => ({
      tagName: g.tagName,
      href: g.getAttribute("href")
    })), r = Qn(o, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? j('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && j("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const g of this.tabs) {
      const f = $n(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), this.nsKey);
      f ? this.mapTabs[f] = g : j('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', g);
    }
    for (const g of this.panels) {
      const f = (g.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      f && (this.mapPanels[f] = g);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const u = this;
    this._clickHandlers = [];
    for (const g of this.tabs) {
      if (g[e + "Trigger"]) continue;
      const f = function(d) {
        const h = g.tagName === "A";
        if (!h && (d.ctrlKey || d.metaKey || d.button === 1)) return;
        const w = $n(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), u.nsKey);
        w && (h && !Sn(d) || (u.hashEnabled ? lt(u.nsKey) === w ? u.dom.setAttribute("data-ashlar-tabs-active", w) : ft(u.nsKey, w) : u.dom.setAttribute("data-ashlar-tabs-active", w)));
      };
      g.addEventListener("click", f), g[e + "Trigger"] = f, u._clickHandlers.push({ el: g, handler: f });
    }
    if (this._onRequestSelect = function(g) {
      const f = g.detail && (g.detail.key || g.detail.tab);
      f && u.select(f);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!u.hashEnabled) return;
      const g = lt(u.nsKey);
      u.dom.setAttribute("data-ashlar-tabs-active", g !== null ? g : u.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const g = Xn(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", g);
    }
  }
  i.prototype.select = function(o) {
    const r = (o + "").toLowerCase().trim();
    r && (this.hashEnabled ? lt(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : ft(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(o) {
    var u;
    if (o = Xn(o, Object.keys(this.mapPanels), this.defaultKey), o === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && G(this.dom, "ashlar-tabs:before-change", {
      key: o,
      previousKey: r,
      tab: this.mapTabs[o],
      panel: this.mapPanels[o],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && lt(this.nsKey) !== r && ft(this.nsKey, r));
      return;
    }
    this.activeKey = o;
    for (const g in this.mapTabs) {
      const f = this.mapTabs[g];
      g === o ? (f.hasAttribute("data-ashlar-active") || f.setAttribute("data-ashlar-active", ""), f.getAttribute("aria-selected") !== "true" && f.setAttribute("aria-selected", "true")) : (f.hasAttribute("data-ashlar-active") && f.removeAttribute("data-ashlar-active"), f.getAttribute("aria-selected") !== "false" && f.setAttribute("aria-selected", "false"));
    }
    for (const g in this.mapPanels) {
      const f = this.mapPanels[g], d = g === o;
      f.hidden !== !d && (f.hidden = !d), f.classList.contains("hidden") !== !d && f.classList.toggle("hidden", !d);
      const h = d ? "false" : "true";
      f.getAttribute("aria-hidden") !== h && f.setAttribute("aria-hidden", h);
    }
    if (this.autoFocus) {
      const g = (u = this.mapPanels[o]) == null ? void 0 : u.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      g && setTimeout(() => g.focus({ preventScroll: !0 }), 0);
    }
    q(this.dom, "ashlar-tabs:change", {
      key: o,
      previousKey: r,
      tab: this.mapTabs[o],
      panel: this.mapPanels[o],
      target: this.dom
    });
  }, i.prototype.destroy = function() {
    if (this.dom[e]) {
      this.dom.removeEventListener("ashlar-tabs:request-select", this._onRequestSelect);
      for (const { el: o, handler: r } of this._clickHandlers)
        o.removeEventListener("click", r), delete o[e + "Trigger"];
      this.hashEnabled && window.removeEventListener("hashchange", this._hashHandler), delete this.dom[e];
    }
  }, z(t, e, i, "ashlar-tabs", {
    attributes: l,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(o) {
        const r = Array.from(o.querySelectorAll("[data-ashlar-tab]")).map(function(g) {
          return { tagName: g.tagName, href: g.getAttribute("href") };
        }), u = (o.getAttribute("data-ashlar-tabs-key") || o.id || "").toLowerCase().trim();
        return Qn(r, u).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", a = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-toggle": { effect: f, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, c = /* @__PURE__ */ new Set();
  let i = null;
  function s(d, h) {
    return h === "open" ? "open" : h === "close" || d === "open" ? "close" : "open";
  }
  function o() {
    i || (i = function(d) {
      if (Dt(d)) return;
      const h = d.target.closest("[" + n + "]");
      if (!h || pn(h)) return;
      const w = h.getAttribute(n);
      if (!w) return;
      const p = document.getElementById(w);
      if (!p || !p[e]) return;
      d.preventDefault();
      const m = h.getAttribute(a) || "toggle", A = p.getAttribute(t);
      p.setAttribute(t, s(A, m));
    }, document.addEventListener("click", i));
  }
  function r() {
    c.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function u(d, h) {
    if (!d || !d.id) return;
    const w = document.querySelectorAll(
      "[" + n + '="' + d.id + '"]'
    );
    for (let p = 0; p < w.length; p++)
      w[p].setAttribute("aria-expanded", h ? "true" : "false");
  }
  function g(d) {
    this.dom = d;
    const h = this;
    return this._onRequestOpen = function() {
      h.open();
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function() {
      h.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = d.getAttribute(t) === "open", this.isOpen && d.classList.add("open"), u(d, this.isOpen), c.add(this), o(), this;
  }
  g.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, g.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, g.prototype.toggle = function() {
    const d = this.dom.getAttribute(t);
    this.dom.setAttribute(t, s(d, "toggle"));
  }, g.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), c.delete(this), delete this.dom[e], r());
  };
  function f(d) {
    const h = d[e];
    if (!h) return;
    const p = d.getAttribute(t) === "open";
    if (p !== h.isOpen)
      if (p) {
        if (G(d, "ashlar-toggle:before-open", { target: d }).defaultPrevented) {
          d.setAttribute(t, "close");
          return;
        }
        h.isOpen = !0, d.classList.add("open"), u(d, !0), q(d, "ashlar-toggle:open", { target: d });
      } else {
        if (G(d, "ashlar-toggle:before-close", { target: d }).defaultPrevented) {
          d.setAttribute(t, "open");
          return;
        }
        h.isOpen = !1, d.classList.remove("open"), u(d, !1), q(d, "ashlar-toggle:close", { target: d });
      }
  }
  z(t, e, g, "ashlar-toggle", {
    attributes: l,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-accordion", e = "ashlarAccordion";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function a(l) {
    return this.dom = l, this._onToggleOpen = function(c) {
      if (!c.detail || !c.detail.target || c.detail.target.closest("[data-ashlar-accordion]") !== l) return;
      const i = l.querySelectorAll("[data-ashlar-toggle]");
      for (const s of i)
        s !== c.detail.target && s.closest("[data-ashlar-accordion]") === l && s.getAttribute("data-ashlar-toggle") === "open" && s.setAttribute("data-ashlar-toggle", "close");
      q(l, "ashlar-accordion:change", { target: c.detail.target });
    }, l.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, z(t, e, a, "ashlar-accordion", {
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
  }, l = Y(a);
  function c(i) {
    this.dom = i, X(this, i, l), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const s = this;
    return this._onRequestOpen = function() {
      s.toggleEl && s.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      s.toggleEl && s.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (s.toggleEl) {
        const o = s.toggleEl.getAttribute("data-ashlar-toggle");
        s.toggleEl.setAttribute("data-ashlar-toggle", o === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(o) {
      const r = s.toggleEl && s.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (o.key === "Escape") {
        r && (o.preventDefault(), o.stopPropagation(), s.toggleEl.setAttribute("data-ashlar-toggle", "close"), s.triggerBtn && s.triggerBtn.focus());
        return;
      }
      if (o.key === "Tab") {
        r && (s.triggerBtn && s.triggerBtn.focus(), s.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const u = s._getMenuItems();
      if (u.length === 0) return;
      if (!r && (o.key === "ArrowDown" || o.key === "ArrowUp")) {
        o.preventDefault(), s.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const f = s._getMenuItems();
          f.length > 0 && s._focusItem(f, o.key === "ArrowDown" ? 0 : f.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const g = u.indexOf(document.activeElement);
      if (o.key === "ArrowDown") {
        o.preventDefault();
        const f = g < u.length - 1 ? g + 1 : 0;
        s._focusItem(u, f);
      } else if (o.key === "ArrowUp") {
        o.preventDefault();
        const f = g > 0 ? g - 1 : u.length - 1;
        s._focusItem(u, f);
      } else o.key === "Home" ? (o.preventDefault(), s._focusItem(u, 0)) : o.key === "End" && (o.preventDefault(), s._focusItem(u, u.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(o) {
      !o.detail || o.detail.target !== s.toggleEl || (s.triggerBtn && s.triggerBtn.setAttribute("aria-expanded", "true"), typeof s.toggleEl.showPopover == "function" && s.toggleEl.showPopover(), s._initMenuAria(), s._reposition(), s._addOutsideClickListener(), s._addScrollRepositionListener(), s._addResizeCloseListener(), q(i, "ashlar-dropdown:open", { target: o.detail.target }));
    }, this._onToggleClose = function(o) {
      !o.detail || o.detail.target !== s.toggleEl || (s.triggerBtn && s.triggerBtn.setAttribute("aria-expanded", "false"), s._removeOutsideClickListener(), s._removeScrollRepositionListener(), s._removeResizeCloseListener(), s.toggleEl.style.top = "", s.toggleEl.style.left = "", s.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof s.toggleEl.hidePopover == "function" && s.toggleEl.matches(":popover-open") && s.toggleEl.hidePopover(), q(i, "ashlar-dropdown:close", { target: o.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose)), this;
  }
  c.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const o of i)
      o.setAttribute("role", "none");
    const s = this._getMenuItems();
    for (let o = 0; o < s.length; o++)
      s[o].setAttribute("role", "menuitem"), s[o].setAttribute("tabindex", o === 0 ? "0" : "-1");
  }, c.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, c.prototype._focusItem = function(i, s) {
    for (let o = 0; o < i.length; o++)
      i[o].setAttribute("tabindex", o === s ? "0" : "-1");
    i[s] && i[s].focus();
  }, c.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), s = sn(this.toggleEl), o = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, u = Ce(i, s, r, o), g = u.top + "px", f = u.left + "px";
    this.toggleEl.style.top !== g && (this.toggleEl.style.top = g), this.toggleEl.style.left !== f && (this.toggleEl.style.left = f), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== u.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", u.placement);
  }, c.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(s) {
      if (!(i.dom.contains(s.target) && s.target !== i.toggleEl)) {
        if (i.toggleEl && i.toggleEl.contains(s.target)) {
          if (s.target !== i.toggleEl || !s.isTrusted || !(s.detail > 0)) return;
          const o = i.toggleEl.getBoundingClientRect();
          if (s.clientX >= o.left && s.clientX <= o.right && s.clientY >= o.top && s.clientY <= o.bottom) return;
        }
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && i.toggleEl.setAttribute("data-ashlar-toggle", "close");
      }
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0);
  }, c.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, c.prototype._addScrollRepositionListener = function() {
    const i = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      i._scrollRepositionRaf || (i._scrollRepositionRaf = requestAnimationFrame(function() {
        i._scrollRepositionRaf = null, i._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, c.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, c.prototype._addResizeCloseListener = function() {
    const i = this;
    this._boundResizeClose = function() {
      i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && i.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, window.addEventListener("resize", this._boundResizeClose);
  }, c.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null);
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose)), delete this.dom[e]);
  }, z(t, e, c, "ashlar-dropdown", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", a = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: g, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, c = [];
  let i = null;
  function s() {
    i || (i = function(f) {
      if (f.key !== "Escape" || c.length === 0) return;
      c[c.length - 1].close();
    }, document.addEventListener("keydown", i));
  }
  function o() {
    c.length > 0 || i && (document.removeEventListener("keydown", i), i = null);
  }
  function r(f) {
    this.dom = f, this.isOpen = f.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const d = this;
    return this._onRequestOpen = function(h) {
      const w = h.detail && h.detail.trigger ? h.detail.trigger : null;
      d.open(w);
    }, this._onRequestClose = function() {
      d.close();
    }, this._onRequestToggle = function(h) {
      const w = h.detail && h.detail.trigger ? h.detail.trigger : null;
      d.toggle(w);
    }, this._onNativeToggle = function(h) {
      h.newState === "closed" && d.isOpen && (d._applyClose(), d.dom.setAttribute(t, "closed"));
    }, f.addEventListener("ashlar-popover:request-open", this._onRequestOpen), f.addEventListener("ashlar-popover:request-close", this._onRequestClose), f.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), f.addEventListener("toggle", this._onNativeToggle), f.hasAttribute("tabindex") || f.setAttribute("tabindex", "-1"), f.hasAttribute("role") || f.setAttribute("role", "dialog"), f.hasAttribute("popover") || f.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  r.prototype.open = function(f) {
    this.isOpen || (this.trigger = f || null, this.dom.setAttribute(t, "open"));
  }, r.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, r.prototype.toggle = function(f) {
    this.isOpen ? this.close() : this.open(f);
  }, r.prototype._applyOpen = function(f) {
    this.isOpen = !0, f && (this.trigger = f), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const d = sn(this.dom);
    if (this.trigger) {
      const m = this.trigger.getBoundingClientRect(), A = this.dom.getAttribute(a) || "bottom", S = Ce(m, d, A, 8);
      this.dom.style.top = S.top + "px", this.dom.style.left = S.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", S.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const h = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), w = Array.prototype.find.call(h, ee);
    w ? w.focus() : this.dom.focus();
    const p = this;
    this._boundDocClick = function(m) {
      if (p.dom.contains(m.target)) {
        if (m.target !== p.dom || !m.isTrusted || !(m.detail > 0)) return;
        const A = p.dom.getBoundingClientRect();
        if (m.clientX >= A.left && m.clientX <= A.right && m.clientY >= A.top && m.clientY <= A.bottom) return;
      }
      p.trigger && p.trigger.contains(m.target) || p.close();
    }, p._docClickTimeout = setTimeout(function() {
      p._docClickTimeout = null, document.addEventListener("click", p._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!p.trigger || !document.contains(p.dom)) return;
      const m = p.trigger.getBoundingClientRect(), A = sn(p.dom), S = p.dom.getAttribute(a) || "bottom", C = Ce(m, A, S, 8), I = C.top + "px", b = C.left + "px";
      p.dom.style.top !== I && (p.dom.style.top = I), p.dom.style.left !== b && (p.dom.style.left = b), p.dom.getAttribute("data-ashlar-popover-placement") !== C.placement && p.dom.setAttribute("data-ashlar-popover-placement", C.placement);
    }, this._boundReposition = function() {
      p._repositionRaf || (p._repositionRaf = requestAnimationFrame(function() {
        p._repositionRaf = null, p._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), c.push(this), s(), q(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, r.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const f = c.indexOf(this);
    f !== -1 && c.splice(f, 1), o(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, q(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function u(f) {
    this.dom = f;
    const d = f.getAttribute(n);
    return f.setAttribute("aria-haspopup", "dialog"), f.setAttribute("aria-expanded", "false"), f.setAttribute("aria-controls", d), this._onClick = function(h) {
      if (h.ctrlKey || h.metaKey || h.button === 1) return;
      h.preventDefault();
      const w = document.getElementById(d);
      if (!w) return;
      w[e] && (w[e].trigger = f);
      const p = w.getAttribute(t);
      w.setAttribute(t, p === "open" ? "closed" : "open");
    }, f.addEventListener("click", this._onClick), this;
  }
  u.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function g(f) {
    const d = f[e];
    if (!d) return;
    const w = f.getAttribute(t) === "open";
    if (w !== d.isOpen)
      if (w) {
        if (G(f, "ashlar-popover:before-open", {
          popoverId: f.id,
          target: f,
          trigger: d.trigger
        }).defaultPrevented) {
          f.setAttribute(t, "closed");
          return;
        }
        d._applyOpen(d.trigger);
      } else {
        if (G(f, "ashlar-popover:before-close", {
          popoverId: f.id,
          target: f,
          trigger: d.trigger
        }).defaultPrevented) {
          f.setAttribute(t, "open");
          return;
        }
        d._applyClose();
      }
  }
  z(t, e, r, "ashlar-popover", {
    attributes: l
  }), z(n, e + "Trigger", u, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", l = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const c = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, s = null, o = null, r = null, u = null, g = null, f = null;
  function d() {
    return s && s.parentNode || (s = document.getElementById(l), s || (s = document.createElement("div"), s.id = l, document.body.appendChild(s)), s.hasAttribute("popover") || s.setAttribute("popover", "manual")), s;
  }
  function h() {
    f || (f = function(S) {
      S.key === "Escape" && m();
    }, document.addEventListener("keydown", f));
  }
  function w() {
    f && (document.removeEventListener("keydown", f), f = null);
  }
  function p(S) {
    if (r === S) return;
    m();
    const C = S.getAttribute(e) || S.getAttribute("title");
    if (!C) return;
    d(), typeof s.showPopover == "function" && s.showPopover(), S.hasAttribute("title") && (u = S.getAttribute("title"), S.removeAttribute("title"));
    const I = S.getAttribute("aria-describedby");
    I ? g = I : g = null;
    const b = document.createElement("div");
    b.className = "ashlar-tooltip", b.textContent = C, S[a + "Uid"] || (i += 1, S[a + "Uid"] = "ashlar-tooltip-" + i), b.id = S[a + "Uid"], s.appendChild(b);
    const _ = b.offsetWidth, E = b.offsetHeight, v = S.getBoundingClientRect(), y = S.getAttribute(n) || "top", T = Ce(v, { width: _, height: E }, y, 6);
    b.style.top = T.top + "px", b.style.left = T.left + "px", b.setAttribute("data-ashlar-tooltip-placement", T.placement), g ? S.setAttribute("aria-describedby", g + " " + b.id) : S.setAttribute("aria-describedby", b.id), o = b, r = S, h();
  }
  function m() {
    if (!o) {
      w();
      return;
    }
    r && (g !== null ? r.setAttribute("aria-describedby", g) : r.removeAttribute("aria-describedby"), g = null, u !== null && r.setAttribute("title", u)), u = null, o.parentNode && o.parentNode.removeChild(o), o = null, r = null, s && typeof s.hidePopover == "function" && s.matches(":popover-open") && s.hidePopover(), w();
  }
  function A(S) {
    return this.dom = S, S.hasAttribute("data-ashlar-tooltip-enhanced") || (S.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      p(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && m();
    }, this._onFocus = function() {
      p(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && m();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  A.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && m(), this._addedEnhancedAttr && S.removeAttribute("data-ashlar-tooltip-enhanced"), delete S[a], delete S[a + "Uid"];
  }, z(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    a,
    A,
    "ashlar-tooltip",
    {
      attributes: c
    }
  );
})();
(function() {
  const t = "data-ashlar-toast", e = "ashlarToast", n = "ashlar-toast-item";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Vt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Vt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, l = Y(a);
  function c(p) {
    if (!(!p || !(p instanceof HTMLElement)) && (p.hasAttribute("popover") || p.setAttribute("popover", "manual"), typeof p.showPopover == "function")) {
      if (p.matches(":popover-open"))
        try {
          p.hidePopover();
        } catch {
        }
      try {
        p.showPopover();
      } catch {
      }
    }
  }
  function i(p) {
    if (!p || !(p instanceof HTMLElement)) return;
    if (p.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof p.hidePopover == "function" && p.matches(":popover-open"))
      try {
        p.hidePopover();
      } catch {
      }
  }
  function s(p) {
    this.dom = p, X(this, p, l);
    const m = Array.from(p.querySelectorAll("[data-ashlar-toast-item]"));
    for (; m.length > this.max; ) p.removeChild(m.shift());
    for (const A of m) d(A, this);
    return m.length > 0 && c(p), this;
  }
  s.prototype.enqueue = function(p) {
    if (!p) return;
    const m = o(p, this.dom);
    if (!m) return;
    const A = Number.isFinite(p.timeout) ? p.timeout : this.timeoutDefault;
    u(this, m), A > 0 && (m._timer = setTimeout(() => g(m), A));
  }, s.prototype.clear = function() {
    for (const p of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      g(p);
  }, s.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const p of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        g(p);
      i(this.dom), delete this.dom[e];
    }
  };
  function o(p, m) {
    const A = ((p.type || "") + "").trim().toLowerCase(), S = rt(m, n, "ashlar-toast");
    if (!S)
      return j('[ashlar-toast] Template "' + n + '" not found'), null;
    it(S, {
      type: A,
      title: p.title,
      message: typeof p.message == "string" ? p.message : void 0
    });
    const C = S.firstElementChild;
    if (!C) return null;
    C.hasAttribute("data-ashlar-toast-item") || C.setAttribute("data-ashlar-toast-item", ""), C.classList.add("ashlar-enter");
    const I = C.querySelector('[data-ashlar-field="message"]');
    I && r(I, p);
    const b = C.querySelector("[data-ashlar-toast-close]");
    return b && b.addEventListener("click", function() {
      g(C);
    }), C;
  }
  function r(p, m) {
    if (Array.isArray(m.message)) {
      const A = document.createElement("ul");
      for (const S of m.message) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      p.appendChild(A);
    }
    if (m.data && m.data.errors) {
      const A = document.createElement("ul");
      for (const S of Object.values(m.data.errors).flat()) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      p.appendChild(A);
    }
  }
  function u(p, m) {
    const A = Array.from(p.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; A.length >= p.max && A.length > 0; ) p.dom.removeChild(A.shift());
    p.dom.appendChild(m), c(p.dom), requestAnimationFrame(() => m.classList.remove("ashlar-enter"));
  }
  function g(p) {
    if (!p || !p.parentNode) return;
    const m = p.parentNode;
    clearTimeout(p._timer), p.classList.remove("ashlar-enter"), p.classList.add("ashlar-out"), setTimeout(() => {
      p.parentNode && (p.parentNode.removeChild(p), i(m));
    }, 200);
  }
  function f(p) {
    let m = p && p.container;
    return typeof m == "string" && (m = document.querySelector(m)), m instanceof HTMLElement || (m = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), m || null;
  }
  function d(p, m) {
    if (p._ashlarToastHydrated) return;
    p._ashlarToastHydrated = !0;
    const A = p.querySelector("[data-ashlar-toast-close]");
    A && A.addEventListener("click", function() {
      g(p);
    });
    const S = +(p.getAttribute("data-ashlar-toast-timeout") ?? m.timeoutDefault);
    S > 0 && (p._timer = setTimeout(function() {
      g(p);
    }, S));
  }
  function h(p) {
    const m = p.detail || {}, A = f(m);
    if (!A) {
      j("[ashlar-toast] No toast container found");
      return;
    }
    (A[e] || (A[e] = new s(A))).enqueue(m);
  }
  function w(p) {
    const m = p && p.detail || {};
    if (m.container) {
      const A = f(m);
      A && (A[e] || (A[e] = new s(A))).clear();
    } else {
      const A = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(A))
        (S[e] || (S[e] = new s(S))).clear();
    }
  }
  mt(function() {
    window.addEventListener("ashlar-toast:enqueue", h), window.addEventListener("ashlar-toast:clear", w), window.addEventListener("ashlar-modal:open", function() {
      const p = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const m of Array.from(p))
        m.querySelectorAll("[data-ashlar-toast-item]").length > 0 && c(m);
    });
  }, "ashlar-toast"), z(t, e, s, "ashlar-toast", {
    attributes: a
  });
})();
function gi(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function oa(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function _i(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = oa(t.name), a = String(t.type || "").toLowerCase();
  return e.some((l) => {
    if (l.includes("/")) {
      if (l.endsWith("/*")) {
        const c = l.slice(0, -1);
        return a.startsWith(c);
      }
      return a === l;
    }
    return n === l;
  });
}
function bi(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, l = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], c = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(c, l.length - 1), s = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(s) + " " + l[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-upload": { prop: "uploadUrl", read: Q, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: Q, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Vt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Vt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ashlar-upload-file-field": { prop: "fileFieldName", read: Q, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ashlar-upload-ids-field": { prop: "idsFieldName", read: Q, type: "string", fallback: a, description: "Form field name for submitting uploaded file IDs" },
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
  }, c = Y(l);
  function i(r, u, g) {
    return bi(r, u, g);
  }
  function s() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function o(r) {
    this.dom = r, X(this, r, c), this.dict = wn(r, "data-ashlar-upload-dict"), this.locale = Z(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || j('[ashlar-upload] Missing <input type="file"> in container:', r);
    const u = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = gi(u), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  o.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const u = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let f = 0; f < u.length; f++) {
      const d = u[f], h = d.getAttribute("data-ashlar-upload-id"), w = "file-" + ++r.fileIdCounter;
      d.setAttribute("data-ashlar-upload-local-id", w);
      const p = d.querySelector('[data-ashlar-field="name"]'), m = d.querySelector('[data-ashlar-field="sizeText"]'), A = d.getAttribute("data-ashlar-upload-size"), S = A ? parseInt(A, 10) : null;
      r.uploadedFiles.set(w, {
        serverId: h || null,
        name: p ? p.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : m ? m.textContent.trim() : ""
      });
    }
    const g = this.dom.querySelectorAll('input[type="hidden"]');
    for (let f = 0; f < g.length; f++) {
      const d = g[f];
      if (d.name === r.idsFieldName && d.value && !Array.from(r.uploadedFiles.values()).some(function(w) {
        return String(w.serverId) === String(d.value);
      })) {
        const w = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(w, {
          serverId: d.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, o.prototype._syncHiddenInputs = function() {
    const r = this, u = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < u.length; g++)
      u[g].name === r.idsFieldName && u[g].remove();
    for (const [, g] of this.uploadedFiles)
      if (g.serverId) {
        const f = document.createElement("input");
        f.type = "hidden", f.name = r.idsFieldName, f.value = g.serverId, r.dom.appendChild(f);
      }
  }, o.prototype._bindEvents = function() {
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
      const f = g.closest("[data-ashlar-upload-item]");
      if (f) {
        const d = f.getAttribute("data-ashlar-upload-local-id");
        d && r.remove(d);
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
  }, o.prototype.upload = function(r) {
    const u = this, g = Array.from(r);
    for (let f = 0; f < g.length; f++) {
      const d = g[f];
      if (u.maxFiles > 0 && u.uploadedFiles.size >= u.maxFiles) {
        q(u.dom, "ashlar-upload:invalid", {
          file: d,
          reason: "max-files"
        });
        continue;
      }
      if (!_i(d, u.allowedExts)) {
        q(u.dom, "ashlar-upload:invalid", {
          file: d,
          reason: "accept"
        });
        continue;
      }
      if (u.maxSize > 0 && d.size > u.maxSize) {
        q(u.dom, "ashlar-upload:invalid", {
          file: d,
          reason: "max-size"
        });
        continue;
      }
      G(u.dom, "ashlar-upload:before-upload", { file: d }).defaultPrevented || u._uploadSingleFile(d);
    }
  }, o.prototype._uploadSingleFile = function(r) {
    const u = this, g = "file-" + ++u.fileIdCounter, f = oa(r.name);
    let d = null;
    if (this.list) {
      const A = rt(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (A && (d = A.firstElementChild, d)) {
        d.setAttribute("data-ashlar-upload-item", ""), d.setAttribute("data-ashlar-upload-local-id", g), d.setAttribute("data-ashlar-upload-ext", f), d.setAttribute("data-ashlar-upload-state", "uploading"), it(d, {
          name: r.name,
          sizeText: "0%",
          removeLabel: u.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = d.querySelector('[data-ashlar-upload-action="remove"]');
        S && (S.disabled = !0);
        const C = d.querySelector("[data-ashlar-progress]");
        C && C.setAttribute("data-ashlar-progress", "0"), u.list.appendChild(d);
      }
    }
    const h = new FormData();
    h.append(u.fileFieldName, r);
    const w = this.dom.querySelectorAll("input, select, textarea");
    for (let A = 0; A < w.length; A++) {
      const S = w[A];
      !S.name || S.name === u.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || h.append(S.name, S.value);
    }
    const p = new XMLHttpRequest();
    u.uploadedFiles.set(g, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: p
    }), p.upload.addEventListener("progress", function(A) {
      if (A.lengthComputable) {
        const S = Math.round(A.loaded / A.total * 100);
        if (d) {
          const C = d.querySelector("[data-ashlar-progress]");
          C && C.setAttribute("data-ashlar-progress", String(S)), it(d, { sizeText: S + "%" });
        }
        q(u.dom, "ashlar-upload:progress", {
          localId: g,
          file: r,
          percent: S,
          loaded: A.loaded,
          total: A.total
        });
      }
    }), p.addEventListener("load", function() {
      const A = u.uploadedFiles.get(g);
      if (A && delete A.xhr, p.status >= 200 && p.status < 300) {
        let S;
        try {
          S = JSON.parse(p.responseText);
        } catch (I) {
          m(u.dict.error || "Error", p.status, I);
          return;
        }
        const C = S.id || S.serverId;
        if (d) {
          d.removeAttribute("data-ashlar-upload-state"), C && d.setAttribute("data-ashlar-upload-id", String(C)), it(d, {
            sizeText: i(S.size || r.size, u.locale, u.dict),
            uploading: !1
          });
          const I = d.querySelector('[data-ashlar-upload-action="remove"]');
          I && (I.disabled = !1);
        }
        A && (A.serverId = C, A.size = S.size || r.size, A.name = S.name || r.name), u._syncHiddenInputs(), q(u.dom, "ashlar-upload:uploaded", {
          localId: g,
          serverId: C,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(p.responseText).message || "";
        } catch {
        }
        m(S, p.status, null);
      }
    }), p.addEventListener("error", function() {
      const A = u.uploadedFiles.get(g);
      A && delete A.xhr, m("", 0, null);
    });
    function m(A, S, C) {
      if (d) {
        d.setAttribute("data-ashlar-upload-state", "error"), it(d, {
          sizeText: u.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const I = d.querySelector('[data-ashlar-upload-action="remove"]');
        I && (I.disabled = !1);
      }
      q(u.dom, "ashlar-upload:error", {
        file: r,
        message: A,
        status: S,
        error: C
      });
    }
    u.uploadUrl ? (p.open("POST", u.uploadUrl), p.setRequestHeader("X-CSRF-TOKEN", s()), p.setRequestHeader("X-Requested-With", "XMLHttpRequest"), p.setRequestHeader("Accept", "application/json"), p.send(h)) : j("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, o.prototype.remove = function(r) {
    const u = this;
    let g = null, f = null;
    if (u.uploadedFiles.has(r))
      g = r, f = u.uploadedFiles.get(r);
    else
      for (const [p, m] of u.uploadedFiles)
        if (String(m.serverId) === String(r)) {
          g = p, f = m;
          break;
        }
    if (!g || !f || G(u.dom, "ashlar-upload:before-remove", {
      localId: g,
      serverId: f.serverId
    }).defaultPrevented) return;
    const h = u.list ? u.list.querySelector('[data-ashlar-upload-local-id="' + g + '"]') : null;
    if (f.xhr && typeof f.xhr.abort == "function" && f.xhr.abort(), !f.serverId) {
      h && h.remove(), u.uploadedFiles.delete(g), u._syncHiddenInputs(), q(u.dom, "ashlar-upload:removed", { localId: g, serverId: null });
      return;
    }
    let w = null;
    if (u.deleteUrlPattern ? w = u.deleteUrlPattern.replace("{id}", encodeURIComponent(f.serverId)) : u.uploadUrl && u.uploadUrl.includes("{id}") && (w = u.uploadUrl.replace("{id}", encodeURIComponent(f.serverId))), !w) {
      h && h.remove(), u.uploadedFiles.delete(g), u._syncHiddenInputs(), q(u.dom, "ashlar-upload:removed", { localId: g, serverId: f.serverId });
      return;
    }
    h && (h.setAttribute("data-ashlar-upload-state", "deleting"), it(h, { deleting: !0 })), fetch(w, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": s(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(p) {
      p.ok ? (h && h.remove(), u.uploadedFiles.delete(g), u._syncHiddenInputs(), q(u.dom, "ashlar-upload:removed", {
        localId: g,
        serverId: f.serverId
      })) : (h && (h.removeAttribute("data-ashlar-upload-state"), it(h, { deleting: !1 })), q(u.dom, "ashlar-upload:error", {
        file: f,
        message: "",
        status: p.status
      }));
    }).catch(function(p) {
      h && (h.removeAttribute("data-ashlar-upload-state"), it(h, { deleting: !1 })), q(u.dom, "ashlar-upload:error", {
        file: f,
        message: "",
        status: 0,
        error: p
      });
    });
  }, o.prototype.clear = function() {
    const r = this;
    if (!G(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, g] of this.uploadedFiles)
        if (g.xhr && typeof g.xhr.abort == "function" && g.xhr.abort(), g.serverId) {
          let f = null;
          r.deleteUrlPattern ? f = r.deleteUrlPattern.replace("{id}", encodeURIComponent(g.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (f = r.uploadUrl.replace("{id}", encodeURIComponent(g.serverId))), f && fetch(f, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": s(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      r.uploadedFiles.clear(), r.list && (r.list.innerHTML = ""), r._syncHiddenInputs(), q(r.dom, "ashlar-upload:cleared", {});
    }
  }, o.prototype.getFileIds = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return r.serverId;
    }).filter(Boolean);
  }, o.prototype.getFiles = function() {
    return Array.from(this.uploadedFiles.values()).map(function(r) {
      return {
        serverId: r.serverId,
        name: r.name,
        size: r.size
      };
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const [, r] of this.uploadedFiles)
        r.xhr && typeof r.xhr.abort == "function" && r.xhr.abort();
      this.zone.removeEventListener("click", this._onZoneClick), this.input && this.input.removeEventListener("change", this._onInputChange), this.zone.removeEventListener("dragenter", this._onDragEnter), this.zone.removeEventListener("dragover", this._onDragOver), this.zone.removeEventListener("dragleave", this._onDragLeave), this.zone.removeEventListener("drop", this._onDrop), this.list && this.list.removeEventListener("click", this._onListClick), this.dom.removeEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.removeEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-upload:request-clear", this._onRequestClear), this.uploadedFiles.clear(), this.dict = {}, delete this.dom[e];
    }
  }, z(t, e, o, "ashlar-upload", {
    attributes: l
  });
})();
function la(t, e) {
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
function ca(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const l = n.length;
    for (let c = 0; c < l; c++)
      a += String.fromCharCode(n[c]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function da(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), a = new Uint8Array(n.length);
      for (let l = 0; l < n.length; l++)
        a[l] = n.charCodeAt(l);
      return new TextDecoder().decode(a);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function ua(t, e) {
  const n = String(e || "ashlar-ashlar");
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const l = a.length || 1, c = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    c[i] = t[i] ^ a[i % l];
  return c;
}
function ha(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const l = ua(a, e);
  let c = "";
  for (let i = 0; i < l.length; i++)
    c += String.fromCharCode(l[i]);
  return typeof btoa < "u" ? btoa(c) : typeof Buffer < "u" ? Buffer.from(l).toString("base64") : "";
}
function fa(t, e = "ashlar-ashlar") {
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
    const l = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++)
      l[i] = a.charCodeAt(i);
    const c = ua(l, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(c);
    if (typeof Buffer < "u")
      return Buffer.from(c).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function pa(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, l = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: l };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function yi(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = pa(e);
  return n.codec === "base64" ? ca(t) : n.codec === "xor" ? ha(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => la(a, n.shift));
}
function je(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = pa(e);
  return n.codec === "base64" ? da(t) : n.codec === "xor" ? fa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => la(a, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const s = i[e];
    s && s.deobfuscate();
  }
  const a = {
    "data-ashlar-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ashlar-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ashlar-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function l(i) {
    return i[e] ? i[e] : (i[e] = this, this.dom = i, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  l.prototype.deobfuscate = function() {
    const i = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((p) => !this.dom.contains(p.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const p = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(m) {
          return m.parentElement && m.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; p.nextNode(); )
        this._originalTextNodes.push({
          node: p.currentNode,
          raw: p.currentNode.nodeValue
        });
    }
    const o = this.dom.getAttribute(t), r = parseInt(o, 10), u = isNaN(r) ? 13 : r, g = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), f = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let d = "rot";
    g === "xor" || g === "base64" ? d = g : f && (d = "xor");
    const h = f || "ashlar-ashlar", w = { codec: d, shift: u, key: h };
    if (this._originalTextNodes)
      for (let p = 0; p < this._originalTextNodes.length; p++) {
        const m = this._originalTextNodes[p];
        m.node && m.raw && m.raw.length > 0 && (m.node.nodeValue = je(m.raw, w));
      }
    if (i && this._originalHref) {
      const p = je(this._originalHref, w);
      this.dom.setAttribute("href", p);
    }
    q(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: d,
      shift: u,
      key: d === "xor" ? h : null
    });
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const s = this._originalTextNodes[i];
          s.node && s.raw && (s.node.nodeValue = s.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const c = z(t, e, l, "ashlar-obfuscator", {
    attributes: a
  });
  c.obfuscate = yi, c.deobfuscate = je, c.utf8ToBase64 = ca, c.base64ToUtf8 = da, c.xorObfuscate = ha, c.xorDeobfuscate = fa;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function a(s) {
    return s.isContentEditable ? !1 : (s.protocol === "http:" || s.protocol === "https:") && s.hostname !== window.location.hostname;
  }
  function l(s) {
    return ((s.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function c(s) {
    return this.dom = s, this._added = null, this.sync(), this;
  }
  c.prototype.sync = function() {
    const s = a(this.dom);
    s && !this._added ? this._decorate() : !s && this._added && this._restore();
  }, c.prototype._decorate = function() {
    const s = this.dom;
    if (s.getAttribute("data-ashlar-external-link") === "processed") return;
    const o = ["noopener", "noreferrer"].filter((u) => !s.relList.contains(u)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = l(s), this._added = { target: s.getAttribute("target"), rel: o, hint: r }, s.target = "_blank", s.relList.add(...o), s.appendChild(r), s.setAttribute("data-ashlar-external-link", "processed"), q(s, "ashlar-external-links:processed", {
      link: s,
      href: s.href
    });
  }, c.prototype._restore = function() {
    const s = this.dom, o = this._added;
    o && (this._added = null, o.hint.remove(), o.target === null ? s.removeAttribute("target") : s.setAttribute("target", o.target), s.relList.remove(...o.rel), s.relList.length || s.removeAttribute("rel"), s.removeAttribute("data-ashlar-external-link"));
  }, c.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = z(t, e, c, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(s) {
      s[e].sync();
    }
  });
  i.process = function(s) {
    const o = s || document.body;
    i(o);
    for (const r of o.querySelectorAll(t)) r[e].sync();
  }, Gt(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const s of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      s.textContent = l(s.parentElement);
  }), mt(function() {
    document.body.addEventListener("click", function(s) {
      const o = s.target.closest("a, area");
      o && o.getAttribute("data-ashlar-external-link") === "processed" && q(o, "ashlar-external-links:clicked", {
        link: o,
        href: o.href,
        text: o.textContent || o.title || ""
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
  function l(m) {
    n && (n.textContent = m, n.classList.add("ashlar-link-status--visible"));
  }
  function c() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(m, A) {
    if (A.target.closest("a, button, input, select, textarea")) return;
    const S = m.querySelector("a");
    if (!S) return;
    const C = S.getAttribute("href");
    if (!C || !Nt(C, "href")) return;
    if (A.ctrlKey || A.metaKey || A.button === 1) {
      window.open(C, "_blank", "noopener,noreferrer");
      return;
    }
    G(m, "ashlar-link:navigate", { target: m, href: C, link: S }).defaultPrevented || S.click();
  }
  function s(m) {
    const A = m.querySelector("a");
    if (!A) return;
    const S = A.getAttribute("href");
    S && l(S);
  }
  function o() {
    c();
  }
  function r(m) {
    m[e + "Row"] || !m.querySelector("a") || (m[e + "Row"] = !0, m._ashlarLinkClick = function(S) {
      i(m, S);
    }, m._ashlarLinkEnter = function() {
      s(m);
    }, m.addEventListener("click", m._ashlarLinkClick), m.addEventListener("mouseenter", m._ashlarLinkEnter), m.addEventListener("mouseleave", o));
  }
  function u(m) {
    m[e + "Row"] && (m._ashlarLinkClick && m.removeEventListener("click", m._ashlarLinkClick), m._ashlarLinkEnter && m.removeEventListener("mouseenter", m._ashlarLinkEnter), m.removeEventListener("mouseleave", o), delete m._ashlarLinkClick, delete m._ashlarLinkEnter, delete m[e + "Row"]);
  }
  function g(m) {
    if (!m[e + "Init"]) return;
    const A = m.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && m.querySelector("tbody") || m;
      for (const C of S.querySelectorAll("tr"))
        u(C);
    } else
      u(m);
    delete m[e + "Init"];
  }
  function f(m) {
    if (m[e + "Init"]) return;
    m[e + "Init"] = !0;
    const A = m.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && m.querySelector("tbody") || m;
      for (const C of S.querySelectorAll("tr"))
        r(C);
    } else
      r(m);
  }
  function d(m) {
    m.hasAttribute && m.hasAttribute(t) && f(m);
    const A = m.querySelectorAll ? m.querySelectorAll("[" + t + "]") : [];
    for (const S of A)
      f(S);
  }
  function h() {
    mt(function() {
      De({
        query: "[" + t + "]",
        onInit: function(m) {
          d(m);
        },
        onSubtreeChange: function(m, A) {
          for (let S = 0; S < A.addedNodes.length; S++) {
            const C = A.addedNodes[S];
            if (C.nodeType === 1) {
              if (C.tagName === "TR")
                r(C);
              else if (C.querySelectorAll) {
                const I = C.querySelectorAll("tr");
                for (let b = 0; b < I.length; b++)
                  r(I[b]);
              }
            }
          }
        }
      }), $t([t], function(m) {
        m.hasAttribute && m.hasAttribute(t) ? d(m) : g(m);
      });
    }, "ashlar-link");
  }
  function w(m) {
    d(m);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: w, destroy: g });
  function p() {
    a(), h(), w(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", p) : p();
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
  function a(l) {
    if (l[e]) return l[e];
    if (!(!l || l.tagName !== "A" && l.tagName !== "BUTTON"))
      return l[e] = this, this.dom = l, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(l) {
    if (this.dom.tagName === "A" && (l.ctrlKey || l.metaKey || l.shiftKey || l.altKey || l.button !== 0))
      return;
    let c = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (c || (c = (this.dom.getAttribute("href") || "").trim()), !c || c === "#")
      return;
    !c.startsWith("#") && !c.startsWith(".") && !c.startsWith("[") && (c = "#" + c);
    let i = null;
    try {
      i = document.querySelector(c);
    } catch {
      const h = c.replace(/^#/, "");
      i = document.getElementById(h);
    }
    if (!i) return;
    l.preventDefault();
    const s = this.dom.getAttribute("data-ashlar-scroll-set");
    if (s) {
      const d = s.indexOf(":");
      if (d !== -1) {
        const h = s.slice(0, d).trim(), w = s.slice(d + 1).trim();
        try {
          const p = document.querySelector(h);
          p && (p.value = w, p.dispatchEvent(new Event("input", { bubbles: !0 })), p.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (G(this.dom, "ashlar-scroll:before-scroll", {
      target: i,
      link: this.dom,
      href: c
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", u = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (i.scrollIntoView({ behavior: r, block: u }), kt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", c);
      } catch {
      }
    const f = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (f !== "false" && f !== "0") {
      const d = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), h = isNaN(d) ? 450 : d;
      window.setTimeout(function() {
        let w = null;
        if (f && f !== "true" && f !== "1")
          try {
            w = document.querySelector(f);
          } catch {
          }
        w || (w = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !w && i.getAttribute("tabindex") !== null && (w = i), w && typeof w.focus == "function" && w.focus({ preventScroll: !0 });
      }, h);
    }
    q(this.dom, "ashlar-scroll:scrolled", {
      target: i,
      link: this.dom,
      href: c
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, z(t, e, a, "ashlar-scroll", {
    attributes: n
  });
})();
function wi(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function vi(t) {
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
    "data-ashlar-scrollspy": { effect: s, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, l = "0px 0px -60% 0px";
  function c(o) {
    this.dom = o, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = o.getAttribute(t) || "";
    const r = o.querySelectorAll('a[href^="#"]');
    for (let g = 0; g < r.length; g++) {
      const f = vi(r[g].getAttribute("href")), d = f ? document.getElementById(f) : null;
      d && (this._links.has(f) || (this._links.set(f, []), this._sections.push(d), this._geometry.set(f, { inZone: !1, fullyVisible: !1 })), this._links.get(f).push(r[g]));
    }
    if (this._sections.sort(function(g, f) {
      return g.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), i(this, this._committed, !0), !this._sections.length) return this;
    const u = this;
    this._zone = new IntersectionObserver(function(g) {
      for (let f = 0; f < g.length; f++)
        u._geometry.get(g[f].target.id).inZone = g[f].isIntersecting;
      u._update();
    }, { rootMargin: l, threshold: 0 }), this._end = new IntersectionObserver(function(g) {
      for (let f = 0; f < g.length; f++)
        u._geometry.get(g[f].target.id).fullyVisible = g[f].intersectionRatio >= 0.98;
      u._update();
    }, { threshold: [0.98, 1] });
    for (let g = 0; g < this._sections.length; g++) this._zone.observe(this._sections[g]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  c.prototype._update = function() {
    const o = this, r = wi(this._sections.map(function(u) {
      const g = o._geometry.get(u.id);
      return { id: u.id, inZone: g.inZone, fullyVisible: g.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, c.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(o, r, u) {
    const g = r ? o._links.get(r) : null;
    if (g)
      for (let f = 0; f < g.length; f++)
        u ? g[f].setAttribute("aria-current", n) : g[f].removeAttribute("aria-current");
  }
  function s(o) {
    const r = o[e];
    if (!r) return;
    const u = r._committed, g = o.getAttribute(t) || "";
    if (g === u) return;
    if (G(o, "ashlar-scrollspy:before-change", { from: u, to: g }).defaultPrevented) {
      o.setAttribute(t, u);
      return;
    }
    i(r, u, !1), i(r, g, !0), r._committed = g;
    const d = g ? r._links.get(g) : null;
    q(o, "ashlar-scrollspy:change", { from: u, to: g, link: d ? d[0] : null });
  }
  z(t, e, c, "ashlar-scrollspy", {
    attributes: a
  });
})();
function Ai(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function Ei(t, e, n, a) {
  const c = t != null && String(t).trim() !== "" ? String(t).trim() : Tn(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(c)) return null;
  const i = c.indexOf(".");
  return {
    value: parseFloat(c),
    decimals: i === -1 ? 0 : c.length - i - 1
  };
}
function Si(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * Ai(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: h, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = Y(n), l = /* @__PURE__ */ new Set();
  let c = null;
  function i(w) {
    for (let p = 0; p < w.length; p++) {
      const m = w[p];
      if (!m.isIntersecting) continue;
      const A = m.target[e];
      o(A, m.target), A && A._run();
    }
  }
  function s(w) {
    c || (c = new IntersectionObserver(i, { threshold: 0.4 })), l.add(w), c.observe(w.dom);
  }
  function o(w, p) {
    w && l.delete(w), c && c.unobserve(p), c && l.size === 0 && (c.disconnect(), c = null);
  }
  function r(w) {
    return w.getAttribute(t) === "done" ? "done" : "idle";
  }
  const u = /* @__PURE__ */ new Set();
  let g = !1;
  function f() {
    Gt(), !g && (g = !0, document.addEventListener("ashlar-core:locale-change", function() {
      u.forEach(function(w) {
        w._onLocaleChange();
      });
    }));
  }
  function d(w) {
    return this.dom = w, X(this, w, a), this.isRunning = !1, this._frame = 0, this._authored = w.textContent, this._parsed = this._target(), this._committed = r(w), u.add(this), f(), this._committed === "idle" && this._arm(), this;
  }
  d.prototype._target = function() {
    const w = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), p = ie(Z(this.dom));
    return Ei(w, this._authored, p.groupSep, p.decimalSep);
  }, d.prototype._onLocaleChange = function() {
    const w = this._target() || this._parsed;
    if (!w) return;
    this._parsed = w;
    const p = nt(w.value, Z(this.dom), { maxDecimals: w.decimals });
    this._authored = p, this.isRunning || (this.dom.textContent = p);
  }, d.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const w = this._target();
      w && (this._parsed = w);
    }
    s(this);
  }, d.prototype._run = function() {
    const w = this.dom, p = this._target() || this._parsed;
    if (!p) {
      w.setAttribute(t, "done");
      return;
    }
    if (this._parsed = p, G(w, "ashlar-count:before-start", { value: p.value }).defaultPrevented || ae() || !(this.duration > 0)) {
      w.setAttribute(t, "done");
      return;
    }
    const A = this, S = this.duration, C = performance.now();
    this.isRunning = !0, q(w, "ashlar-count:start", { value: p.value });
    function I(b) {
      if (!document.body.contains(w)) {
        A.isRunning = !1, A._frame = 0;
        return;
      }
      const _ = (b - C) / S;
      if (_ >= 1) {
        A._frame = 0, w.setAttribute(t, "done");
        return;
      }
      w.textContent = nt(Si(p.value, _, p.decimals), Z(w), { maxDecimals: p.decimals }), A._frame = requestAnimationFrame(I);
    }
    this._frame = requestAnimationFrame(I);
  }, d.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, d.prototype.destroy = function() {
    this.dom[e] && (u.delete(this), this._stop(), o(this, this.dom), delete this.dom[e]);
  };
  function h(w) {
    const p = w[e];
    if (!p) return;
    const m = r(w);
    if (m === p._committed) return;
    if (p._committed = m, m === "idle") {
      p._arm();
      return;
    }
    o(p, w), p._stop(), w.textContent = p._authored;
    const A = p._target();
    q(w, "ashlar-count:done", { value: A ? A.value : null });
  }
  z(t, e, d, "ashlar-count", {
    attributes: n
  });
})();
function Ti(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function ki(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: h, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, l = "cubic-bezier(0.2, 0.7, 0.2, 1)", c = 90, i = 450, s = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], o = /* @__PURE__ */ new Set();
  let r = null;
  function u(w) {
    let p = 0;
    for (let m = 0; m < w.length; m++) {
      const A = w[m], S = A.target[e];
      if (S) {
        if (S._committed === "auto") {
          const C = A.boundingClientRect, I = Ti(C.top, C.bottom, window.innerHeight);
          I === "shown" && f(S), S._quiet = I === "shown", A.target.setAttribute(t, I);
          continue;
        }
        A.isIntersecting && (S._delay = ki(p++, c, i), A.target.setAttribute(t, "shown"));
      }
    }
  }
  function g(w) {
    r || (r = new IntersectionObserver(u, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), o.add(w), r.observe(w.dom);
  }
  function f(w) {
    o.delete(w) && (r && r.unobserve(w.dom), r && o.size === 0 && (r.disconnect(), r = null));
  }
  function d(w) {
    this.dom = w, this._animation = null, this._delay = 0, this._quiet = !1;
    const p = w.getAttribute(t);
    return this._committed = p === "idle" || p === "shown" ? p : "auto", ae() && this._committed !== "shown" ? (this._committed = "shown", w.setAttribute(t, "shown"), this) : (this._committed !== "shown" && g(this), this);
  }
  d.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ae()) return;
    const w = this;
    this._animation = this.dom.animate(s, {
      duration: a,
      delay: this._delay,
      easing: l,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      w._animation = null;
    };
  }, d.prototype.destroy = function() {
    this.dom[e] && (f(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function h(w) {
    const p = w[e];
    if (!p) return;
    const m = w.getAttribute(t) === "idle" ? "idle" : "shown";
    if (m === p._committed) return;
    if (m === "idle") {
      p._animation && p._animation.cancel(), p._animation = null, p._committed = "idle", g(p);
      return;
    }
    if (p._quiet) {
      p._quiet = !1, p._committed = "shown";
      return;
    }
    if (G(w, "ashlar-reveal:before-show", { target: w }).defaultPrevented) {
      w.setAttribute(t, "idle");
      return;
    }
    f(p), p._committed = "shown", p._play(), p._delay = 0, q(w, "ashlar-reveal:show", { target: w });
  }
  z(t, e, d, "ashlar-reveal", {
    attributes: n
  });
})();
function Ci(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const c = t.chars - 1;
    return c <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: c, phase: "erase" }, wait: n.erase };
  }
  const l = t.chars + 1;
  return l >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: l, phase: "type" }, wait: n.type };
}
function Li(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: s, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = Y(n), l = 350, c = 300;
  function i(o) {
    this.dom = o, X(this, o, a), this._items = [];
    for (let u = 0; u < o.children.length; u++)
      o.children[u].tagName === "LI" && this._items.push(o.children[u]);
    if (this._texts = this._items.map(function(u) {
      return u.textContent;
    }), this._lengths = this._texts.map(function(u) {
      return Array.from(u).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || ae(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(u) {
      u.type === "focusout" && o.contains(u.relatedTarget) || (r._held = !1);
    }, o.addEventListener("pointerenter", this._onHold), o.addEventListener("pointerleave", this._onRelease), o.addEventListener("focusin", this._onHold), o.addEventListener("focusout", this._onRelease), this._committed = o.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (o.getAttribute(t) !== "running" && o.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  i.prototype._timing = function() {
    const o = this.speed;
    return { type: o, erase: Math.round(o / 2), hold: this.hold, gap: l };
  }, i.prototype._render = function() {
    const o = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const u = this._items[r];
      r === o.index ? (u.removeAttribute("hidden"), u.textContent = Li(this._texts[r], o.chars)) : (u.setAttribute("hidden", ""), u.textContent = this._texts[r]);
    }
  }, i.prototype._schedule = function(o) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, o);
  }, i.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(c);
      return;
    }
    const o = Ci(this._state, this._lengths, this._timing());
    this._state = o.state, this._render(), this._schedule(o.wait);
  }, i.prototype._complete = function() {
    clearTimeout(this._timer), this._timer = 0;
    const o = this._state.index;
    this._state = { index: o, chars: this._lengths[o], phase: "hold" }, this._render();
  }, i.prototype.destroy = function() {
    if (this.dom[e]) {
      if (!this._inert) {
        clearTimeout(this._timer), this.dom.removeEventListener("pointerenter", this._onHold), this.dom.removeEventListener("pointerleave", this._onRelease), this.dom.removeEventListener("focusin", this._onHold), this.dom.removeEventListener("focusout", this._onRelease);
        for (let o = 0; o < this._items.length; o++)
          this._items[o].removeAttribute("hidden"), this._items[o].textContent = this._texts[o];
      }
      delete this.dom[e];
    }
  };
  function s(o) {
    const r = o[e];
    if (!r || r._inert) return;
    const u = r._committed, g = o.getAttribute(t) === "paused" ? "paused" : "running";
    if (g === u) return;
    const f = g === "paused";
    if ((f ? G(o, "ashlar-typewriter:before-pause", { index: r._state.index }) : G(o, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      o.setAttribute(t, u);
      return;
    }
    r._committed = g, r._complete(), f ? q(o, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(o, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  z(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function xi(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: c, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function l(i) {
    this.dom = i, this._originals = [];
    for (let o = 0; o < i.children.length; o++)
      i.children[o].tagName === "LI" && this._originals.push(i.children[o]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || ae(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const s = this;
    return this._resize = new ResizeObserver(function() {
      s._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  l.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, s = this.dom.scrollWidth / i, o = xi(s, this.dom.parentElement.clientWidth);
    for (let r = i; r < o; r++)
      for (let u = 0; u < this._originals.length; u++) {
        const g = this._originals[u].cloneNode(!0);
        g.setAttribute(n, ""), g.setAttribute("aria-hidden", "true"), g.setAttribute("inert", "");
        const f = g.querySelectorAll("[id]");
        for (let d = 0; d < f.length; d++) f[d].removeAttribute("id");
        g.removeAttribute("id"), this.dom.appendChild(g), this._clones.push(g);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let i = 0; i < this._clones.length; i++) this._clones[i].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function c(i) {
    const s = i[e];
    if (!s || s._inert) return;
    const o = s._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === o) return;
    const u = r === "paused";
    if ((u ? G(i, "ashlar-marquee:before-pause", { target: i }) : G(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, o);
      return;
    }
    s._committed = r, u ? q(i, "ashlar-marquee:pause", { target: i }) : q(i, "ashlar-marquee:resume", { target: i });
  }
  z(t, e, l, "ashlar-marquee", {
    attributes: a
  });
})();
const te = ["Ctrl", "Alt", "Shift", "Meta"], Ii = {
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
function ma(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = Ii[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function ga(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let l = "";
  for (let i = 0; i < n.length; i++) {
    const s = ma(n[i]);
    if (!s) return "";
    if (te.indexOf(s) !== -1) {
      a.add(s);
      continue;
    }
    if (l) return "";
    l = s;
  }
  if (!l) return "";
  const c = [];
  for (let i = 0; i < te.length; i++)
    a.has(te[i]) && c.push(te[i]);
  return c.push(l), c.join("+");
}
function qi(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let l = 0; l < n.length; l++) {
    const c = ga(n[l]);
    c && a.indexOf(c) === -1 && a.push(c);
  }
  return a;
}
function Ri(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : ga(a ? a + "+" + n : n);
}
function Di(t) {
  if (!t) return "";
  const e = ma(t.key);
  if (!e || te.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function Oi(t) {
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
function Mi(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const l = String(e.tagName || "").toLowerCase();
  return l === "button" ? a === "Enter" || a === "Space" : l === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", l = "data-ashlar-key-modifier", c = "data-ashlar-key-for", i = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(A) {
    const S = A[e];
    if (S) {
      if (!A.hasAttribute(t)) {
        S.destroy();
        return;
      }
      S.sync();
    }
  }
  function o(A) {
    const S = A[i];
    S && !A.hasAttribute(c) && S.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: s, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: s, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: s, description: "Permits shortcut execution even when focused inside an editable input" }
  }, u = {
    "data-ashlar-key-for": { type: "string", effect: o, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, g = /* @__PURE__ */ new Set();
  let f = null;
  function d() {
    f || (f = function(A) {
      if (A.defaultPrevented || A.isComposing || A.repeat) return;
      const S = Di(A);
      if (!S) return;
      const C = Ca(A.target), I = document.querySelectorAll("[" + t + "], [" + c + "]");
      let b = null, _ = !1, E = !1;
      for (let T = 0; T < I.length; T++) {
        const L = I[T], k = L[e] || L[i];
        if (!k || !k.matches(S) || C && !k.allowsInput()) continue;
        const x = k.resolveTarget(), D = Oi(x);
        if (!(!D || !La(x, D))) {
          if (Mi(A, x, D, S)) {
            E = !0;
            continue;
          }
          b ? _ = !0 : b = { host: L, target: x, action: D };
        }
      }
      if (E || !b) return;
      _ && j('[ashlar-key] Duplicate active shortcut "' + S + '"; first DOM match wins.');
      const v = {
        source: b.host,
        target: b.target,
        action: b.action,
        key: S,
        event: A
      };
      G(b.host, "ashlar-key:before-trigger", v).defaultPrevented || (A.preventDefault(), b.target[b.action](), q(b.host, "ashlar-key:trigger", v));
    }, document.addEventListener("keydown", f));
  }
  function h() {
    g.size > 0 || !f || (document.removeEventListener("keydown", f), f = null);
  }
  function w(A) {
    return this.dom = A, this.shortcuts = [], g.add(this), this.sync(), d(), this;
  }
  w.prototype.sync = function() {
    this.shortcuts = qi(this.dom.getAttribute(t));
  }, w.prototype.matches = function(A) {
    return this.shortcuts.indexOf(A) !== -1;
  }, w.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, w.prototype.resolveTarget = function() {
    const A = this.dom.getAttribute(n);
    return A ? m(A, n) : this.dom;
  }, w.prototype.destroy = function() {
    this.dom[e] && (g.delete(this), delete this.dom[e], h());
  };
  function p(A) {
    return this.dom = A, g.add(this), d(), this;
  }
  p.prototype._modifierContext = function() {
    return this.dom.closest("[" + l + "], [data-ashlar-key-map]");
  }, p.prototype.shortcut = function() {
    const A = this._modifierContext(), S = A && (A.getAttribute(l) || A.getAttribute("data-ashlar-key-map")) || "";
    return Ri(S, this.dom.textContent);
  }, p.prototype.matches = function(A) {
    return this.shortcut() === A;
  }, p.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const A = this._modifierContext();
    return !!(A && A.hasAttribute(a));
  }, p.prototype.resolveTarget = function() {
    return m(this.dom.getAttribute(c), c);
  }, p.prototype.destroy = function() {
    this.dom[i] && (g.delete(this), delete this.dom[i], h());
  };
  function m(A, S) {
    if (!A) return null;
    try {
      const C = document.querySelector(A) || document.getElementById(A);
      return C || j("[ashlar-key] Target not found for " + S + ' selector or ID "' + A + '".'), C;
    } catch {
      const I = document.getElementById(A);
      return I || (j("[ashlar-key] Invalid " + S + ' selector "' + A + '".'), null);
    }
  }
  z(t, e, w, "ashlar-key", {
    attributes: r
  }), z(c, i, p, "ashlar-key-for", {
    attributes: u
  });
})();
function Ni(t, e, n = 100) {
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
    const s = i[e];
    s && c.call(s);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function l(i) {
    return this.dom = i, this._parentObserver = null, c.call(this), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function c() {
    const i = this.dom.getAttribute("data-ashlar-progress"), s = this.dom.parentElement, o = s ? s.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), u = Ni(r, o, 100), g = Kr(i, u);
    this.dom.style.width = g.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(g.min)), this.dom.setAttribute("aria-valuemax", String(g.max)), this.dom.setAttribute("aria-valuenow", String(g.clampedValue)), q(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: g.value,
      max: g.max,
      percentage: g.percentage
    });
  }
  z(
    t,
    e,
    l,
    "ashlar-progress",
    {
      attributes: a
    }
  ), $t(["data-ashlar-progress-max"], function(i) {
    const s = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let o = 0; o < s.length; o++) {
      const r = s[o][e];
      r && c.call(r);
    }
  });
})();
function Fi(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function Pi(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let l = 0; l < a.length; l++) {
    const c = e[a[l]];
    let i = "";
    if (c.col !== null && c.col !== void 0 ? i = t[c.col] || "" : c.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(c.attr) || ""), !kn(i, c.values))
      return !1;
  }
  return !0;
}
function Yn(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const l = e.getAttribute("data-ashlar-filter-col");
    if (l !== null && !isNaN(parseInt(l, 10)))
      return parseInt(l, 10);
    if (typeof e.closest == "function") {
      const c = e.closest("th");
      if (c && typeof c.cellIndex == "number")
        return c.cellIndex;
      const i = e.closest("[data-ashlar-popover], [id]");
      if (i && i.id) {
        const s = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (s && typeof s.querySelector == "function") {
          const o = s.querySelector('[data-ashlar-popover-for="' + i.id + '"]');
          if (o && typeof o.closest == "function") {
            const r = o.closest("th");
            if (r && typeof r.cellIndex == "number")
              return r.cellIndex;
          }
        }
      }
    }
  }
  if (t && n && typeof t.querySelectorAll == "function") {
    const l = t.querySelectorAll("thead th, tr:first-child th"), c = String(n).trim().toLowerCase();
    for (let i = 0; i < l.length; i++) {
      const s = l[i], o = s.getAttribute("data-ashlar-table-filter-col") || s.getAttribute("data-ashlar-filter-col") || s.getAttribute("data-ashlar-filter-key") || s.getAttribute("data-ashlar-table-col") || s.getAttribute("data-ashlar-col") || s.getAttribute("data-ashlar-field");
      if (o && o.trim().toLowerCase() === c)
        return typeof s.cellIndex == "number" ? s.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, s = i && i.id || e.id || null;
      if (s)
        for (let o = 0; o < l.length; o++) {
          const r = l[o];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + s + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : o;
        }
    }
    for (let i = 0; i < l.length; i++) {
      const s = l[i], r = Array.from(s.childNodes || []).filter((g) => g.nodeType === 3), u = (r.length > 0 ? r.map((g) => g.textContent.trim()).join(" ") : s.textContent || "").trim().toLowerCase();
      if (u && u === c)
        return typeof s.cellIndex == "number" ? s.cellIndex : i;
    }
  }
  return null;
}
function Bi(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const l = t[a];
    !e && l.key && (e = l.key), l.checked && !l.isReset && l.value && n.push(l.value);
  }
  return { key: e, values: n };
}
function Ui(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Jn(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", l = "data-ashlar-filter-hide", c = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", s = "data-ashlar-hash", o = "data-ashlar-query", r = "data-ashlar-filter-values", u = "data-ashlar-filter-target", g = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const f = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: Q, fallback: null, effect: I, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: I, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: I, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: I, description: "Encoded active filter values" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" }
  }, d = Y(f);
  function h(b) {
    if (!b.hasAttribute(o)) return null;
    const _ = b.getAttribute(o);
    if (_ && _.trim() !== "") return _.trim();
    const E = b.getAttribute(i);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const v = b.querySelector("[" + n + "]");
    if (v) {
      const y = v.getAttribute(n);
      if (y && y.trim() !== "") return y.trim();
    }
    return qt(b, "filter");
  }
  function w(b) {
    return b.hasAttribute(c) || !b.getAttribute(a);
  }
  function p(b) {
    const _ = b.dom.querySelectorAll("[" + n + "]"), E = [];
    for (let y = 0; y < _.length; y++) {
      const T = _[y];
      E.push({
        key: T.getAttribute(n),
        value: T.getAttribute(a) || "",
        checked: T.checked,
        isReset: w(T)
      });
    }
    const v = Bi(E);
    return { key: v.key, values: v.values, targetId: b.targetId };
  }
  function m(b, _, E) {
    const v = b.querySelectorAll("[" + n + "]"), y = Array.isArray(E) && E.length > 0;
    for (let T = 0; T < v.length; T++) {
      const L = v[T];
      w(L) ? L.checked = !y : y && L.getAttribute(n) === _ && E.indexOf(L.getAttribute(a)) !== -1 ? L.checked = !0 : L.checked = !1;
    }
  }
  function A(b) {
    this.dom = b, X(this, b, d);
    const _ = b.getAttribute(i);
    this.colIndex = _ !== null ? parseInt(_, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = vt(b, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = h(b), this.queryEnabled = !!this.queryParam;
    const E = this, v = Ot(function() {
      E._destroyed || E._render();
    });
    this._queueRender = v;
    const y = Ot(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = y;
    function T() {
      if (!E.targetId) return;
      const k = document.getElementById(E.targetId);
      k && !k.hasAttribute(u) && k.setAttribute(u, E.targetId);
    }
    this._ensureTargetMarked = T, T(), dt(function() {
      E._destroyed || T();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const k = lt(E.nsKey), x = en(k);
      x && x.key && x.values.length > 0 ? m(E.dom, x.key, x.values) : m(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const k = Mt(E.queryParam), x = an(k), D = E.dom.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
      m(E.dom, O, x), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let L = !1;
    if (this.hashEnabled) {
      const k = lt(this.nsKey), x = en(k);
      x && x.key && x.values.length > 0 && (m(b, x.key, x.values), dt(function() {
        E._destroyed || E._render();
      }), L = !0);
    } else if (this.queryEnabled) {
      const k = Mt(this.queryParam), x = an(k);
      if (x.length > 0) {
        const D = b.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
        m(b, O, x), dt(function() {
          E._destroyed || E._render();
        }), L = !0;
      }
    }
    if (!L) {
      const k = Jn(b.getAttribute(r));
      if (k.length > 0) {
        const x = b.querySelector("[" + n + "]"), D = x ? x.getAttribute(n) : null;
        D && (m(b, D, k), dt(function() {
          E._destroyed || E._render();
        }), L = !0);
      }
    }
    if (!L) {
      const k = b.querySelectorAll("[" + n + "]");
      for (let x = 0; x < k.length; x++)
        if (k[x].checked && !w(k[x])) {
          dt(function() {
            E._destroyed || E._render();
          });
          break;
        }
    }
    return this;
  }
  A.prototype._attachHandlers = function() {
    const b = this;
    this._onDomChange = function(_) {
      const E = _.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(n)) return;
      const v = Array.from(b.dom.querySelectorAll("[" + n + "]"));
      if (w(E)) {
        for (let y = 0; y < v.length; y++)
          w(v[y]) || (v[y].checked = !1);
        E.checked = !0, b._queueRender();
        return;
      }
      if (E.checked) {
        for (let T = 0; T < v.length; T++)
          w(v[T]) && (v[T].checked = !1);
        let y = !1;
        for (let T = 0; T < v.length; T++)
          if (w(v[T])) {
            y = !0;
            break;
          }
        if (y) {
          let T = !0;
          for (let L = 0; L < v.length; L++)
            if (!w(v[L]) && !v[L].checked) {
              T = !1;
              break;
            }
          if (T)
            for (let L = 0; L < v.length; L++)
              w(v[L]) ? v[L].checked = !0 : v[L].checked = !1;
        }
      } else {
        let y = !1;
        for (let T = 0; T < v.length; T++)
          if (!w(v[T]) && v[T].checked) {
            y = !0;
            break;
          }
        if (!y)
          for (let T = 0; T < v.length; T++)
            w(v[T]) && (v[T].checked = !0);
      }
      b._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, A.prototype._render = function() {
    const b = this, _ = p(this), E = this._lastSnapshot;
    if (!(!E || E.key !== _.key || Fi(E.values, _.values))) return;
    _.key === null || _.values.length;
    const y = document.getElementById(b.targetId), T = {
      key: _.key,
      values: _.values.slice(),
      targetId: b.targetId
    };
    q(b.dom, "ashlar-filter:change", T);
    let L = !1;
    y && y !== b.dom && G(y, "ashlar-filter:change", T).defaultPrevented && (L = !0);
    const k = E && E.values.length > 0, x = _.values.length === 0;
    if (k && x) {
      const O = { targetId: b.targetId };
      q(b.dom, "ashlar-filter:reset", O), y && y !== b.dom && q(y, "ashlar-filter:reset", O);
    }
    this._lastSnapshot = { key: _.key, values: _.values.slice() };
    const D = Ui(_.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const O = Br(_.key, _.values);
      ft(this.nsKey, O);
    } else if (this.queryEnabled) {
      const O = Hr(_.values), F = this.queryParam || _.key;
      F && Ne(F, O);
    }
    this._delegated = L, !L && b._applyDomFilter(y);
  }, A.prototype._applyDomFilter = function(b) {
    const _ = b || document.getElementById(this.targetId);
    if (!_) return;
    const E = p(this), v = E.key === null || E.values.length === 0, y = _.tagName === "TABLE" ? _ : _.querySelector ? _.querySelector("table") : null;
    if (y)
      this._filterTableRows(E, y);
    else {
      const T = _.children;
      for (let L = 0; L < T.length; L++) {
        const k = T[L], x = v ? null : k.getAttribute("data-" + E.key), D = !v && x !== null && !kn(x, E.values), O = k.hasAttribute(l);
        D && !O ? k.setAttribute(l, "true") : !D && O && k.removeAttribute(l);
      }
    }
  };
  function S(b) {
    if (!b) return "";
    const _ = b.querySelector ? b.querySelector("[data-ashlar-value]") : null;
    return wt(_ || b);
  }
  function C(b) {
    return !!(!b || typeof b != "object" || b.tagName === "TEMPLATE" || typeof b.hasAttribute == "function" && (b.hasAttribute("data-ashlar-sort-exclude") || b.hasAttribute("data-ashlar-table-empty") || b.hasAttribute("hidden")) || b.classList && b.classList.contains("hidden") || b.style && b.style.display === "none");
  }
  A.prototype._filterTableRows = function(b, _) {
    if (!_) {
      const k = document.getElementById(this.targetId);
      if (!k || (_ = k.tagName === "TABLE" ? k : k.querySelector ? k.querySelector("table") : null, !_)) return;
    }
    const E = Yn(_, this.dom, b.key, this.colIndex), v = b.key || this.dom.getAttribute("data-ashlar-filter-key") || (E !== null ? "col" + E : "attr-filter"), y = b.values;
    g.has(_) || g.set(_, {});
    const T = g.get(_);
    v && y.length > 0 ? T[v] = {
      col: E,
      values: y.slice(),
      attr: "data-" + v
    } : v && delete T[v];
    const L = _.tBodies;
    for (let k = 0; k < L.length; k++) {
      const x = L[k].rows;
      for (let D = 0; D < x.length; D++) {
        const O = x[D];
        if (C(O)) continue;
        const F = {};
        for (let U = 0; U < O.cells.length; U++)
          F[U] = S(O.cells[U]);
        const P = !Pi(F, T, O), H = O.hasAttribute(l);
        P && !H ? O.setAttribute(l, "true") : !P && H && O.removeAttribute(l);
      }
    }
  }, A.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const b = document.getElementById(this.targetId);
    if (b) {
      const _ = b.tagName === "TABLE" ? b : b.querySelector ? b.querySelector("table") : null;
      if (_ && g.has(_)) {
        const E = g.get(_), v = Yn(_, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), y = this.dom.getAttribute("data-ashlar-filter-key") || (v !== null ? "col" + v : this.colIndex !== null ? "col" + this.colIndex : null);
        y && E[y] && (delete E[y], this._filterTableRows({ key: null, values: [] }, _)), Object.keys(E).length === 0 && g.delete(_);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && b.removeAttribute(u);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function I(b, _) {
    const E = b[e];
    if (!(!E || E._destroyed))
      if (_ === s)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = vt(b, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (_ === o)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = h(b), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (_ === r) {
        const v = Jn(b.getAttribute(r)), y = b.querySelector("[" + n + "]"), T = y ? y.getAttribute(n) : null;
        T && (m(b, T, v), E._render());
      } else _ === t && (E.targetId = b.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  z(t, e, A, "ashlar-filter", {
    attributes: f,
    subtreeQuery: "[" + t + "], [" + u + "]",
    onSubtreeChange: function(b, _) {
      if (_.addedNodes.length === 0 && _.removedNodes.length === 0) return;
      let E = null, v = null;
      if (b.hasAttribute(u) ? (v = b, E = b.getAttribute(u) || b.id) : b.hasAttribute(t) && (E = b.getAttribute(t), v = E ? document.getElementById(E) : null), !E || !v) return;
      const y = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let T = 0; T < y.length; T++) {
        const L = y[T][e];
        L && !L._destroyed && !L._delegated && p(L).values.length > 0 && L._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(b) {
        return !!vt(b, "filter") || !!h(b);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", l = "data-ashlar-search-items", c = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", s = "data-ashlar-search-hide", o = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const u = {
    "data-ashlar-search": { type: "string", effect: I, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: I, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: I, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, g = Y(u);
  function f(b) {
    const _ = vt(b, "search");
    if (_) return _;
    if (b.id) {
      const E = document.querySelector("[" + n + '="' + b.id + '"]');
      if (E) {
        const v = vt(E, "search");
        if (v) return v;
      }
    }
    return null;
  }
  function d(b) {
    const _ = qt(b, "search");
    if (_) return _;
    if (b.id) {
      const E = document.querySelector("[" + n + '="' + b.id + '"]');
      if (E) {
        const v = qt(E, "search");
        if (v) return v;
      }
    }
    return null;
  }
  function h(b) {
    return b.matches("input, textarea") ? b : b.querySelector("input, textarea");
  }
  function w(b, _) {
    const E = b.childNodes;
    for (let v = 0; v < E.length; v++) {
      const y = E[v];
      if (y.nodeType === 3) {
        _.push(y.nodeValue);
        continue;
      }
      y.nodeType === 1 && (y.hasAttribute(i) || w(y, _));
    }
  }
  function p(b) {
    if (b._ashlarSearchText !== void 0) return b._ashlarSearchText;
    const _ = [];
    w(b, _);
    const E = ti(_);
    return b._ashlarSearchText = E, E;
  }
  function m(b, _) {
    if (!b.id) return;
    const E = document.querySelectorAll("[" + n + '="' + b.id + '"]');
    for (const v of E) {
      const y = h(v);
      y && y.value !== _ && (y.value = _);
    }
  }
  function A(b) {
    this.dom = b, this.term = b.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const _ = this;
    return this.nsKey = f(b), this.hashEnabled = !!this.nsKey, this.queryParam = d(b), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ot(function() {
      !_._destroyed && !_._delegated && _._applyDomFilter();
    }), this._onHashChange = function() {
      if (_._destroyed || !_.hashEnabled) return;
      const E = lt(_.nsKey), v = _.dom.getAttribute(t) || "";
      E !== null && E !== v ? _.dom.setAttribute(t, E) : E === null && v !== "" && _.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (_._destroyed || !_.queryEnabled) return;
      const E = Mt(_.queryParam) || "", v = _.dom.getAttribute(t) || "";
      E !== v && _.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), dt(function() {
      if (!_._destroyed) {
        if (_.hashEnabled) {
          const E = lt(_.nsKey);
          if (E !== null && E !== _.term) {
            _.term = E, _.dom.setAttribute(t, E), m(_.dom, E), _._apply();
            return;
          }
        } else if (_.queryEnabled) {
          const E = Mt(_.queryParam);
          if (E !== null && E !== _.term) {
            _.term = E, _.dom.setAttribute(t, E), m(_.dom, E), _._apply();
            return;
          }
        }
        Zt(_.term) && (m(_.dom, _.term), _._apply());
      }
    }), this;
  }
  A.prototype._apply = function() {
    const b = this.dom, _ = Zt(this.term), E = on(_);
    this.hashEnabled ? ft(this.nsKey, this.term ? this.term : null) : this.queryEnabled && Ne(this.queryParam, this.term ? this.term : null);
    const v = Za(b.getAttribute(c)), y = G(b, "ashlar-search:change", {
      term: _,
      tokens: E,
      targetId: b.id,
      fields: v
    });
    this._delegated = y.defaultPrevented, !y.defaultPrevented && this._applyDomFilter(E);
  }, A.prototype._applyDomFilter = function(b) {
    const _ = this.dom, E = b !== void 0 ? b : on(Zt(this.term)), v = _.getAttribute(l), y = v ? _.querySelectorAll(v) : _.children;
    for (let T = 0; T < y.length; T++) {
      const L = y[T];
      if (L.hasAttribute(i)) {
        L.hasAttribute(s) && L.removeAttribute(s);
        continue;
      }
      const k = E.length > 0 && !jr(p(L), E), x = L.hasAttribute(s);
      k && !x ? L.setAttribute(s, "true") : !k && x && L.removeAttribute(s);
    }
  }, A.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(b) {
    if (this.dom = b, X(this, b, g), this.input = h(b), this._attachHandler(), this.input && this.input.value.trim()) {
      const _ = this;
      dt(function() {
        const E = document.getElementById(_.targetId);
        E && ((E.getAttribute(t) || "").trim() || _._write(_.input.value));
      });
    }
    return this;
  }
  S.prototype._write = function(b) {
    const _ = document.getElementById(this.targetId);
    _ && _.getAttribute(t) !== b && _.setAttribute(t, b);
  }, S.prototype._attachHandler = function() {
    if (!this.input) return;
    const b = this;
    this._onInput = function() {
      b._write(b.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, S.prototype.destroy = function() {
    this.dom[a] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[a]);
  };
  function C(b) {
    const _ = b.getAttribute("data-ashlar-search-clear-for");
    if (_) {
      const L = document.getElementById(_), k = document.querySelector("[" + n + '="' + _ + '"]'), x = k ? h(k) : null;
      return { target: L, input: x };
    }
    const E = b.closest("[" + t + "]");
    if (E) {
      const L = E.id ? document.querySelector("[" + n + '="' + E.id + '"]') : null, k = L ? h(L) : null;
      return { target: E, input: k };
    }
    const v = b.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (v) {
      const L = v.getAttribute("data-ashlar-table-source") || v.getAttribute("data-ashlar-list-source"), k = L ? document.getElementById(L) : null;
      if (k && k.hasAttribute(t)) {
        const x = document.querySelector("[" + n + '="' + L + '"]'), D = x ? h(x) : null;
        return { target: k, input: D };
      }
    }
    const y = b.closest("[" + n + "]");
    if (y) {
      const L = y.getAttribute(n), k = L ? document.getElementById(L) : null, x = h(y);
      return { target: k, input: x };
    }
    const T = b.parentElement;
    if (T) {
      const L = T.querySelector("[" + n + "]");
      if (L) {
        const k = L.getAttribute(n), x = k ? document.getElementById(k) : null, D = h(L);
        return { target: x, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(b) {
    const _ = b.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!_) return;
    const E = C(_);
    !E.target && !E.input || (b.preventDefault(), E.input && (E.input.value = "", E.input.focus()), E.target && E.target.setAttribute(t, ""));
  });
  function I(b, _) {
    const E = b[e];
    if (!E || E._destroyed) return;
    if (_ === o) {
      E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = f(b), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      return;
    }
    if (_ === r) {
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = d(b), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const v = b.getAttribute(t) || "";
    v !== E.term && (E.term = v, m(b, v), E._apply());
  }
  z(t, e, A, "ashlar-search", {
    attributes: u,
    onSubtreeChange: function(b, _) {
      const E = _.target;
      E && E._ashlarSearchText !== void 0 && delete E._ashlarSearchText, E && E.parentElement && E.parentElement._ashlarSearchText !== void 0 && delete E.parentElement._ashlarSearchText;
      const v = b[e];
      if (v && !v._destroyed && !v._delegated && Zt(v.term) && (_.addedNodes.length > 0 || _.removedNodes.length > 0)) {
        for (let y = 0; y < _.addedNodes.length; y++) {
          const T = _.addedNodes[y];
          T._ashlarSearchText !== void 0 && delete T._ashlarSearchText;
        }
        v._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(b) {
        return !!f(b) || !!d(b);
      }
    }
  }), z(n, a, S, "ashlar-search-control");
})();
function Tt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Hi(t) {
  const e = Tt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function zi(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function Ki(t, e, n, a) {
  const l = Tt(t);
  if (l === "none") return () => 0;
  const c = l === "desc" ? -1 : 1, i = typeof a == "function" ? a : (s) => s;
  return function(s, o) {
    const r = i(s), u = i(o);
    return Me(r, u, e, n) * c;
  };
}
function We(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function ji(t, e) {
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
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", l = "data-ashlar-sort-dir", c = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(h, w) {
    return h.getAttribute(w) || null;
  }
  const o = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: s, effect: d, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: s, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: d, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: d, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: d, description: "URL query parameter name for sort state persistence" }
  }, r = Y(o), u = /* @__PURE__ */ new WeakMap();
  function g(h, w, p) {
    if (w) {
      const m = h.querySelector('[data-ashlar-field="' + w + '"]');
      return m ? wt(m) : "";
    }
    return p != null && h.cells && h.cells[p] ? wt(h.cells[p]) : wt(h);
  }
  function f(h) {
    this.dom = h, X(this, h, r);
    const w = h.closest("th");
    this.column = !this.field && w ? w.cellIndex : null, this._state = Tt(h.getAttribute(a)), h.hasAttribute(a) || h.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = vt(h, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = qt(h, "sort"), this.queryEnabled = !!this.queryParam;
    const p = this;
    this._onClick = function(A) {
      const S = A.target.closest("[" + l + "]");
      if (!S) return;
      const C = Tt(S.getAttribute(l));
      p._apply(C);
    }, h.addEventListener("click", this._onClick), this._onSortChange = function(A) {
      if (p._destroyed || !A.detail) return;
      const S = p._resolveTarget();
      if (!(S && (A.target === S || S.contains(A.target)) || A.detail.targetId && A.detail.targetId === p.targetId)) return;
      if (zi(
        { field: p.field, column: p.column },
        { field: A.detail.field, column: A.detail.column }
      )) {
        const b = Tt(A.detail.direction);
        b && h.getAttribute(a) !== b && (p._state = b, h.setAttribute(a, b), p._updateAriaSort(b));
        return;
      }
      h.getAttribute(a) !== "none" && (p._state = "none", h.setAttribute(a, "none"), p._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (p._destroyed || !p.hashEnabled) return;
      const A = lt(p.nsKey), S = tn(A);
      if (S)
        p.field !== null && S.fieldOrColumn === p.field || p.column !== null && String(p.column) === S.fieldOrColumn ? p._state !== S.direction && p._apply(S.direction, !0) : p._state !== "none" && (p._state = "none", h.setAttribute(a, "none"), p._updateAriaSort("none"));
      else if (p._state !== "none") {
        p._state = "none", h.setAttribute(a, "none"), p._updateAriaSort("none");
        const C = p._resolveTarget();
        C && (G(C, "ashlar-sort:change", {
          field: p.field,
          column: p.column,
          direction: "none",
          targetId: p.targetId
        }).defaultPrevented || p._defaultSort(C, "none"));
      }
    }, this._onPopState = function() {
      if (p._destroyed || !p.queryEnabled) return;
      const A = Mt(p.queryParam), S = nn(), C = rn(A, S);
      if (C)
        p.field !== null && C.fieldOrColumn === p.field || p.column !== null && String(p.column) === C.fieldOrColumn ? p._state !== C.direction && p._apply(C.direction, !0) : p._state !== "none" && (p._state = "none", h.setAttribute(a, "none"), p._updateAriaSort("none"));
      else if (p._state !== "none") {
        p._state = "none", h.setAttribute(a, "none"), p._updateAriaSort("none");
        const I = p._resolveTarget();
        I && (G(I, "ashlar-sort:change", {
          field: p.field,
          column: p.column,
          direction: "none",
          targetId: p.targetId
        }).defaultPrevented || p._defaultSort(I, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let m = !1;
    if (this.hashEnabled) {
      const A = lt(this.nsKey), S = tn(A);
      S && ((p.field !== null && S.fieldOrColumn === p.field || p.column !== null && String(p.column) === S.fieldOrColumn) && dt(function() {
        p._destroyed || p._apply(S.direction, !0);
      }), m = !0);
    } else if (this.queryEnabled) {
      const A = Mt(this.queryParam), S = nn(), C = rn(A, S);
      C && ((p.field !== null && C.fieldOrColumn === p.field || p.column !== null && String(p.column) === C.fieldOrColumn) && dt(function() {
        p._destroyed || p._apply(C.direction, !0);
      }), m = !0);
    }
    if (!m) {
      const A = Tt(h.getAttribute(a));
      A && A !== "none" && dt(function() {
        p._destroyed || p._apply(A, !0);
      });
    }
    return this;
  }
  f.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, f.prototype._updateAriaSort = function(h) {
    const w = this.dom.closest("th");
    w && w.setAttribute("aria-sort", Hi(h));
  }, f.prototype._apply = function(h, w) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const C = this.dom.closest("th");
      C && C.cellIndex !== void 0 && (this.column = C.cellIndex);
    }
    const p = Tt(h);
    this._state = p, this.dom.getAttribute(a) !== p && this.dom.setAttribute(a, p), this._updateAriaSort(p);
    const m = this._resolveTarget();
    if (!m) return;
    const A = {
      field: this.field,
      column: this.column,
      direction: p,
      targetId: this.targetId
    };
    if (!w) {
      if (this.hashEnabled) {
        const C = Pr(this.field !== null ? this.field : this.column, p);
        ft(this.nsKey, C);
      } else if (this.queryEnabled) {
        const C = Ur(this.field !== null ? this.field : this.column, p);
        Ne(this.queryParam, C);
      }
    }
    G(m, "ashlar-sort:change", A).defaultPrevented || this._defaultSort(m, p);
  }, f.prototype._defaultSort = function(h, w) {
    const p = ji(h, this.itemsSelector);
    if (!p.length) return;
    const m = p[0].parentNode, A = p.filter(function(C) {
      return !We(C);
    });
    if (!A.length) return;
    u.has(h) || u.set(h, A.slice());
    let S;
    if (w === "none") {
      const C = u.get(h) || A;
      u.delete(h), S = C.filter(function(I) {
        return I.parentNode === m && !We(I);
      });
    } else {
      const C = this.field, I = this.column, b = A.map(function(y) {
        return { el: y, val: g(y, C, I) };
      }), _ = Oe(b.map(function(y) {
        return y.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base", numeric: !0 }) : null, v = Ki(w, _, E, function(y) {
        return y.val;
      });
      b.sort(v), S = b.map(function(y) {
        return y.el;
      });
    }
    Rr(function() {
      const C = document.createDocumentFragment();
      let I = 0;
      for (let b = 0; b < p.length; b++) {
        const _ = p[b];
        We(_) ? C.appendChild(_) : I < S.length && C.appendChild(S[I++]);
      }
      m.appendChild(C);
    });
  }, f.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function d(h, w) {
    const p = h[e];
    if (!(!p || p._destroyed))
      if (w === n) {
        const m = h.closest("th");
        p.column = !p.field && m ? m.cellIndex : null;
      } else if (w === a) {
        const m = Tt(h.getAttribute(a));
        m !== p._state && p._apply(m);
      } else w === c ? (p.hashEnabled && p._onHashChange && window.removeEventListener("hashchange", p._onHashChange), p.nsKey = vt(h, "sort"), p.hashEnabled = !!p.nsKey, p.hashEnabled && window.addEventListener("hashchange", p._onHashChange)) : w === i && (p.queryEnabled && p._onPopState && window.removeEventListener("popstate", p._onPopState), p.queryParam = qt(h, "sort"), p.queryEnabled = !!p.queryParam, p.queryEnabled && window.addEventListener("popstate", p._onPopState));
  }
  z(t, e, f, "ashlar-sort", {
    attributes: o,
    persist: {
      attr: a,
      hashActive: function(h) {
        return !!vt(h, "sort") || !!qt(h, "sort");
      }
    }
  });
})();
function Wi(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let l = 0;
  if (Array.isArray(t))
    for (let s = 0; s < t.length; s++)
      a.has(t[s]) && l++;
  else
    l = a.size;
  const c = n > 0 && l === n, i = l > 0 && l < n;
  return { totalCount: n, selectedCount: l, isAllSelected: c, isIndeterminate: i };
}
function Zn(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function Ve(t, e, n) {
  const a = new Set(t);
  if (!Array.isArray(e)) return a;
  if (n)
    for (let l = 0; l < e.length; l++)
      e[l] != null && a.add(e[l]);
  else
    for (let l = 0; l < e.length; l++)
      a.delete(e[l]);
  return a;
}
const tr = {};
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(v) {
    var y;
    (y = v[e]) == null || y._syncSource();
  }
  function s(v) {
    const y = v[e];
    y && (y._selectable ? y._enableSelection() : y._disableSelection());
  }
  function o(v) {
    const y = v[e];
    if (!y || !y.isDataDriven || v.getAttribute("data-ashlar-table-source") !== y._boundSource) return;
    const T = v.hasAttribute("data-ashlar-table-window");
    T && !y._windowed ? (clearTimeout(y._initialRequestTimer), y._queryGen++, y._data = [], y._filteredData = [], y._hasInitialSeed = !1, y._enterWindowedMode(), y._kickWindowInitial()) : !T && y._windowed ? (clearTimeout(y._initialRequestTimer), y._exitWindowedMode()) : T && y._cache.configure({ windowSize: y._windowSize });
  }
  function r(v) {
    const y = v[e];
    !y || !y._windowed || y._cache.configure({ pageSize: y._windowPage });
  }
  function u(v) {
    const y = v[e];
    !y || !y._windowed || y._cache.configure({ threshold: y._windowThreshold });
  }
  function g(v) {
    const y = v[e];
    !y || !y._windowed || !(y._declaredTotal >= 0) || y._cache.setGrandTotal(y._declaredTotal);
  }
  const f = {
    "data-ashlar-table": { prop: "name", type: "string", read: Q, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: kt, effect: s, description: "Enables row selection check controls" },
    "data-ashlar-table-sticky": { type: "boolean", fallback: !0, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
    "data-ashlar-table-row": { type: "marker", description: "Table row template element" },
    "data-ashlar-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ashlar-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ashlar-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ashlar-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ashlar-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ashlar-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ashlar-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ashlar-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: o, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ashlar-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Rows requested per page in windowed mode" },
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: u, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Declared unfiltered grand total for a windowed table" }
  }, d = Y(f), h = /* @__PURE__ */ Object.create(null);
  function w(v) {
    if (typeof Intl > "u") return null;
    const y = Z(v) || "";
    return h[y] ?? (h[y] = new Intl.Collator(y || void 0, { sensitivity: "base" }));
  }
  function p(v, y) {
    if (!v) return;
    if (y == null || isNaN(y)) {
      v.removeAttribute("data-ashlar-value"), "value" in v && v.tagName === "DATA" && (v.value = ""), v.ashlarNumber ? v.ashlarNumber.value = NaN : v.textContent = "";
      return;
    }
    const T = String(y);
    v.setAttribute("data-ashlar-value", T), "value" in v && v.tagName === "DATA" && (v.value = T), v.ashlarNumber ? v.ashlarNumber.value = y : v.textContent = T;
  }
  function m(v, y, T) {
    if (T === null) {
      if (!v.hasAttribute(y)) return;
      v.removeAttribute(y);
    } else {
      if (v.getAttribute(y) === T) return;
      v.setAttribute(y, T);
    }
    y === "value" && "value" in v && (v.value = T === null ? "" : T);
  }
  function A(v) {
    return v.id == null ? null : String(v.id);
  }
  function S(v) {
    const y = [];
    for (let T = v.firstElementChild; T; T = T.nextElementSibling)
      T._ashlarBindings && T._ashlarRecord && y.push(T);
    return y;
  }
  function C(v) {
    const y = Wt();
    for (let T = 0; T < v.length; T++) {
      const L = v[T];
      L.style.display !== "none" && y.add(A(L._ashlarRecord), L);
    }
    return y;
  }
  function I(v) {
    const y = Wt(), T = /* @__PURE__ */ new Map();
    for (let L = v.firstElementChild; L; L = L.nextElementSibling)
      L._ashlarHtml !== void 0 && (L._ashlarHtmlKey !== null ? y.add(L._ashlarHtmlKey, L) : L._ashlarRecord && T.set(L._ashlarRecord, L));
    return { keyed: y, unkeyed: T };
  }
  function b(v) {
    const y = document.createElement("tbody");
    return y.innerHTML = v.html, y.firstElementChild;
  }
  function _(v) {
    const y = document.createElement("tr");
    y.className = "ashlar-table__spacer", y.setAttribute("aria-hidden", "true");
    const T = document.createElement("td");
    return T.setAttribute("colspan", v), T.style.padding = "0", T.style.border = "none", y.appendChild(T), y;
  }
  function E(v) {
    this.dom = v, this._authoredVisibility = /* @__PURE__ */ new Map(), X(this, v, d), this.table = v.querySelector("table"), this.tbody = v.querySelector("[data-ashlar-table-body]") || v.querySelector("tbody"), this.thead = v.querySelector("thead");
    const y = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = y ? Array.from(y.querySelectorAll("th")) : [], this._totalSpan = v.querySelector("[data-ashlar-table-total]"), this._filteredSpan = v.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== v ? this._filteredSpan.parentElement : null), this._selectedSpan = v.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== v ? this._selectedSpan.parentElement : null), this._loadingIndicator = v.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && ot(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = v.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const T = this;
    return this._onSetSearch = function(L) {
      const k = (L.detail && L.detail.query != null ? L.detail.query : L.detail && L.detail.term != null ? L.detail.term : "").trim();
      if (T.isDataDriven)
        T.currentSearch = k, q(v, "ashlar-table:search", {
          table: T.name,
          query: T.currentSearch
        }), T._requestData();
      else {
        const x = k.toLowerCase();
        if (x === T._searchTerm) return;
        T._searchTerm = x, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), q(v, "ashlar-table:filter", {
          term: T._searchTerm,
          matched: T._filteredData.length,
          total: T._data.length
        });
      }
    }, v.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(L) {
      L.preventDefault(), T._onSetSearch(L);
    }, v.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      T.isDataDriven ? (T.currentFilters = {}, T.currentSearch = "", q(v, "ashlar-table:clear-filters", { table: T.name }), T._requestData()) : (T._searchTerm = "", T._columnFilters = {}, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), q(v, "ashlar-table:filter", {
        term: "",
        matched: T._filteredData.length,
        total: T._data.length
      }));
    }, v.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      T._selectableActive && (T.selectedIds = Ve(T.selectedIds, Array.from(T.selectedIds), !1), T.selectedCount = 0, T._restoreSelection(), T._updateFooter(), q(v, "ashlar-table:select", { table: T.name, selectedIds: T.selectedIds, count: 0 }));
    }, v.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(v) {
    const y = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const k = L.detail || {};
      if (T.getAttribute("data-ashlar-table-source") !== y._boundSource || Kt(y, k)) return;
      const x = k.data || [], D = k.total != null ? k.total : x.length;
      if (y._hasInitialSeed && !y.isLoaded && x.length === 0 && D === 0)
        return;
      const O = typeof k.search == "string" ? k.search : y.currentSearch;
      if (y._windowed) {
        y._cache.ingest(k) && (y._resultSearch = O, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), y._loadingIndicator && ot(y._authoredVisibility, y._loadingIndicator, !0));
        return;
      }
      y._resultSearch = O, y._data = x, y._lastTotal = D, y._lastFiltered = k.filtered != null ? k.filtered : y._data.length, y.totalCount = y._lastTotal, y.visibleCount = y._lastFiltered, y.isLoaded = !0, y._initialLoaded = !0, y._hasInitialSeed = !1, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), y._loadingIndicator && ot(y._authoredVisibility, y._loadingIndicator, !0), y._vStart = -1, y._vEnd = -1, y._applyFilterAndSort(), y._render(), y._updateFooter(), q(T, "ashlar-table:rendered", {
        table: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      });
    }, T.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (T.getAttribute("data-ashlar-table-source") !== y._boundSource || Kt(y, L.detail)) return;
      const k = !!(L.detail && L.detail.loading);
      k && y._windowed && y._initialLoaded || (T.classList.toggle("ashlar-table--loading", k), T.setAttribute("aria-busy", k ? "true" : "false"), k && !y._initialLoaded && (y.isLoaded = !1, y._showLoadingState()), y._loadingIndicator && ot(y._authoredVisibility, y._loadingIndicator, !(k && y._initialLoaded)));
    }, T.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      y._windowed && y._cache.revalidate();
    }, T.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(L) {
      T.getAttribute("data-ashlar-table-source") !== y._boundSource || Kt(y, L.detail) || y._windowed && y._cache.release(L.detail && L.detail.offset);
    }, T.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      y._windowed && y._requestData();
    }, T.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), y.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, y._requestData());
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(L) {
      if (L.target.closest("[data-ashlar-table-row-select]") || L.target.closest("[data-ashlar-table-row-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const k = L.target.closest("[data-ashlar-table-row]");
      if (!k) return;
      const x = k.getAttribute("data-ashlar-table-row-id"), D = k._ashlarRecord || {};
      q(T, "ashlar-table:row-click", {
        table: y.name,
        id: x,
        record: D
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(L) {
      const k = L.target.closest("[data-ashlar-table-row-action]");
      if (!k) return;
      const x = k.closest("[data-ashlar-table-row]");
      if (!x) return;
      const D = k.getAttribute("data-ashlar-table-row-action"), O = x.getAttribute("data-ashlar-table-row-id"), F = x._ashlarRecord || {};
      q(T, "ashlar-table:row-action", {
        table: y.name,
        id: O,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), v && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), T.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!y.dom[e] || !document.contains(y.dom) || T.getAttribute("data-ashlar-table-source") !== y._boundSource)) {
        if (y._windowed) {
          y._kickWindowInitial();
          return;
        }
        q(T, "ashlar-table:request-data", {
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
      const k = L.detail.direction === "none" ? null : L.detail.direction;
      let x = L.detail.column;
      if (x == null && L.detail.field != null) {
        for (let D = 0; D < y.ths.length; D++)
          if (y.ths[D].getAttribute("data-ashlar-table-col") === L.detail.field) {
            x = D;
            break;
          }
      }
      y._sortCol = k === null || x == null ? -1 : x, y._sortDir = k, y._applyFilterAndSort(), y._vStart = -1, y._vEnd = -1, y._render(), q(T, "ashlar-table:sorted", {
        column: x,
        direction: L.detail.direction,
        matched: y._filteredData.length,
        total: y._data.length
      });
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const k = L.detail.key, x = L.detail.values || [];
      if (k) {
        if (x.length === 0)
          delete y._columnFilters[k];
        else {
          const D = [];
          for (let O = 0; O < x.length; O++)
            D.push(x[O].toLowerCase());
          y._columnFilters[k] = D;
        }
        y._applyFilterAndSort(), y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), q(T, "ashlar-table:filter", {
          term: y._searchTerm,
          matched: y._filteredData.length,
          total: y._data.length
        });
      }
    }, T.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype._syncSource = function() {
    const v = this.dom.getAttribute("data-ashlar-table-source");
    v !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(y) {
      return y.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = v, this.isDataDriven = v !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), ot(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && _t(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, E.prototype._parseRows = function() {
    const v = this.tbody.rows, y = this.ths;
    this._data = [], v.length > 0 && (this._rowHeight = v[0].offsetHeight || 40), this._lockColumnWidths();
    for (let T = 0; T < v.length; T++) {
      const L = v[T], k = [], x = [], D = [];
      for (let H = 0; H < L.cells.length; H++) {
        const U = L.cells[H], K = U.textContent.trim();
        k[H] = wt(U), x[H] = K.toLowerCase(), U.querySelector("[data-ashlar-table-row-action]") || D.push(K.toLowerCase());
      }
      let O = null;
      if (this.isDataDriven) {
        O = {};
        const H = L.getAttribute("data-ashlar-table-row-id");
        H != null && (O.id = H);
        for (let U = 0; U < y.length; U++) {
          const K = y[U].getAttribute("data-ashlar-table-col");
          if (K) {
            const V = U;
            if (V < L.cells.length) {
              const J = L.cells[V];
              O[K] = wt(J);
            }
          }
        }
      }
      const F = {};
      for (let H = 0; H < L.attributes.length; H++) {
        const U = L.attributes[H];
        if (U.name.startsWith("data-") && !U.name.startsWith("data-ashlar-")) {
          const K = U.name.slice(5);
          K && (F[K] = U.value.toLowerCase());
        }
      }
      const P = {
        values: k,
        rawTexts: x,
        attrs: F,
        searchText: D.join(" "),
        id: this.isDataDriven && O ? O.id : void 0,
        ...O,
        el: L,
        html: L.outerHTML
      };
      L._ashlarRecord = P, this._data.push(P);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const v = this._data || [], y = this._searchTerm, T = y ? y.split(/\s+/).filter(Boolean) : [], L = this._columnFilters || {}, k = Object.keys(L), x = k.length > 0, D = {};
    if (x)
      for (let O = 0; O < k.length; O++) {
        const F = k[O];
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
    if (T.length === 0 && !x ? this._filteredData = v.slice() : this._filteredData = v.filter(function(O) {
      if (T.length > 0) {
        for (let F = 0; F < T.length; F++)
          if (!O.searchText || O.searchText.indexOf(T[F]) === -1) return !1;
      }
      if (x)
        for (let F = 0; F < k.length; F++) {
          const P = k[F], H = L[P];
          if (!H || H.length === 0) continue;
          const U = D[P];
          let K = !1;
          if (U !== -1) {
            const V = O.rawTexts && O.rawTexts[U] != null ? O.rawTexts[U] : "", J = O.values && O.values[U] != null ? String(O.values[U]).toLowerCase() : "";
            (H.indexOf(V) !== -1 || H.indexOf(J) !== -1) && (K = !0);
          }
          if (!K && O.attrs && O.attrs[P] !== void 0 && H.indexOf(O.attrs[P]) !== -1 && (K = !0), !K) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = w(this.dom), H = this._filteredData.map(function(K) {
        return K.values ? K.values[O] : void 0;
      }), U = Oe(H);
      this._filteredData.sort(function(K, V) {
        const J = K.values ? K.values[O] : void 0, tt = V.values ? V.values[O] : void 0;
        return Me(J, tt, U, P) * F;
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
    const y = this.dom ? this.dom.clientWidth : 0, T = this.ths.map(function(D) {
      return D.offsetWidth;
    }), L = T.reduce(function(D, O) {
      return D + O;
    }, 0), k = y > 0 && L > 0 && L <= y + 1, x = document.createElement("colgroup");
    this.ths.forEach(function(D, O) {
      const F = document.createElement("col");
      F.style.width = k ? (T[O] / L * 100).toFixed(3) + "%" : T[O] + "px", x.appendChild(F);
    }), this.table.insertBefore(x, this.table.firstChild), this.table.style.tableLayout = "fixed", this._colgroup = x, this._colgroupOwned = !0;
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
        this._filteredData.length > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const v = this._filteredData.length;
        v === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : v > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this, y = this.table && this.table.parentElement || this.tbody, T = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || T.length > 0 && !T[0].html && !T[0].el) {
      const L = this._rowsFor(T);
      ke(y, function() {
        _t(v.tbody, L);
      }), this._selectable && this._updateSelectAll();
    } else {
      const L = [];
      for (let k = 0; k < T.length; k++) {
        const x = T[k].el || b(T[k]);
        x && (T[k].el = x, x._ashlarRecord = T[k], L.push(x));
      }
      ke(y, function() {
        _t(v.tbody, L);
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
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = Nr({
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
    const y = [], T = Array.from(v.querySelectorAll("[data-ashlar-table-cell-attr]"));
    v.hasAttribute("data-ashlar-table-cell-attr") && T.push(v);
    for (let L = 0; L < T.length; L++) {
      const k = T[L].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let x = 0; x < k.length; x++) {
        const D = k[x].trim().split(":");
        if (D.length !== 2) continue;
        const O = D[1].trim();
        if (Ie(O)) {
          j('[ashlar-table] Refusing to bind unsafe attribute "' + O + '" in data-ashlar-table-cell-attr', T[L]);
          continue;
        }
        const F = T[L].getAttribute(O);
        y.push({ el: T[L], field: D[0].trim(), attr: O, base: F, last: F });
      }
    }
    return v._ashlarBindings = { tokens: yr(v), cellAttrs: y }, v._ashlarBindings;
  }, E.prototype._hasRowTemplate = function() {
    const v = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(v + ", template[data-ashlar-table-row]") || document.querySelector(v));
  }, E.prototype._cloneRow = function() {
    let v = rt(this.dom, this.name + "-row", "ashlar-table");
    if (!v) {
      const T = this.dom.querySelector("template[data-ashlar-table-row]");
      T && (v = document.importNode(T.content, !0));
    }
    const y = v ? v.querySelector("[data-ashlar-table-row]") || v.firstElementChild : null;
    return y && this._compileRowBindings(y), y;
  }, E.prototype._createTemplateRow = function() {
    const v = this._cloneRow();
    return !v && yt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), v;
  }, E.prototype._updateRow = function(v, y) {
    y && (v._ashlarBindings || this._compileRowBindings(v), this._bindRow(v, y));
  }, E.prototype._bindRow = function(v, y) {
    v._ashlarRecord = y;
    const T = v._ashlarBindings;
    if (T) {
      Qe(T.tokens, y);
      for (let k = 0; k < T.cellAttrs.length; k++) {
        const x = T.cellAttrs[k], D = y[x.field], O = D == null ? x.base : String(D);
        if (qe(x.attr) && O !== null && !Nt(O, x.attr)) {
          x.last !== tr && j('[ashlar-table] Refusing unsafe URL for "' + x.attr + '" in data-ashlar-table-cell-attr', x.el), x.last = tr, x.el.hasAttribute(x.attr) && x.el.removeAttribute(x.attr);
          continue;
        }
        O !== x.last && (x.last = O, m(x.el, x.attr, O));
      }
      if (T.tokens.texts.length === 0 && T.tokens.attrs.length === 0) {
        T.columns ?? (T.columns = this.ths.flatMap(function(k, x) {
          const D = k.getAttribute("data-ashlar-table-col"), O = v.cells[x];
          return D && O ? [{ field: D, cell: O, initial: Array.from(O.childNodes, function(F) {
            return F.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const k of T.columns) {
          const x = y[k.field], D = x == null ? null : String(x);
          D !== k.last && (k.last = D, D !== null ? k.cell.textContent = D : k.cell.replaceChildren(...k.initial.map(function(O) {
            return O.cloneNode(!0);
          })));
        }
      }
    }
    const L = y.id == null ? null : String(y.id);
    if (m(v, "data-ashlar-table-row-id", L), this._selectable) {
      const k = L !== null && this.selectedIds.has(L);
      v.classList.toggle("ashlar-row-selected", k);
      const x = v.querySelector("[data-ashlar-table-row-select]");
      x && x.checked !== k && (x.checked = k);
    }
  }, E.prototype._ensureSpacers = function(v) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(v) && (this._topTd.setAttribute("colspan", v), this._bottomTd.setAttribute("colspan", v));
      return;
    }
    this._topSpacer = _(v), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = _(v), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(v, y) {
    this._topTd.style.height = v > 0 ? v + "px" : "0px", this._topSpacer.style.display = v > 0 ? "" : "none", this._bottomTd.style.height = y > 0 ? y + "px" : "0px", this._bottomSpacer.style.display = y > 0 ? "" : "none";
  }, E.prototype._growPool = function(v) {
    for (; this._rowPool.length < v; ) {
      const y = this._createTemplateRow();
      if (!y) break;
      this._rowPool.push(y), this.tbody.insertBefore(y, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(v, y, T) {
    const L = Math.min(T, v.length - y), k = S(this.tbody), x = C(k), D = [], O = [], F = /* @__PURE__ */ new Set();
    for (let K = 0; K < L; K++) {
      const V = A(v[y + K]);
      D.push(V);
      const J = x.take(V);
      J && F.add(J), O.push(J);
    }
    we("ashlar-table", this.name, D, this.tbody);
    const P = k.filter(function(K) {
      return !F.has(K);
    });
    let H = 0;
    const U = [];
    for (let K = 0; K < L; K++) {
      const V = O[K] || P[H++] || this._createTemplateRow();
      if (!V) break;
      U.push(V);
    }
    this._rowPool = U, _t(this.tbody, [this._topSpacer].concat(U, [this._bottomSpacer]));
  }, E.prototype._showServerRows = function(v) {
    const y = new Map(this._rowPool.map(function(T) {
      return [T._ashlarRecord, T];
    }));
    this._rowPool = v.map(function(T) {
      const L = T.el || y.get(T) || b(T);
      return L && (T.el = L, L._ashlarRecord = T), L;
    }).filter(Boolean), _t(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(v) {
    const y = this._rowPool, T = Math.abs(v);
    if (!(T === 0 || T >= y.length))
      if (v > 0) {
        const L = y.splice(0, T);
        for (let k = 0; k < T; k++) this.tbody.insertBefore(L[k], this._bottomSpacer);
        y.push(...L);
      } else {
        const L = y.splice(y.length - T, T), k = y[0];
        for (let x = 0; x < T; x++) this.tbody.insertBefore(L[x], k);
        y.unshift(...L);
      }
  }, E.prototype._renderVirtual = function() {
    const v = this._filteredData, y = v.length;
    if (!this._rowHeight || !y) return;
    const T = this._scroll.metrics();
    let L = T.offset;
    if (this._vResized) {
      this._vResized = !1;
      const J = this._vEnd - this._vStart, tt = this._rowPool && this._rowPool[J - 1], gt = tt ? (tt.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / J : 0;
      gt && gt !== this._rowHeight && (this._rowHeight = gt, this._vStart = -1, this._vTop > 0 && (L = this._vTop * gt));
    }
    const k = this._rowHeight;
    this._vTop = L / k;
    const x = Ze(L, T.height, k, y), D = x.start, O = x.end;
    if (D === this._vStart && O === this._vEnd) return;
    const F = this._vStart, P = F >= 0;
    this._vStart = D, this._vEnd = O;
    const H = this.ths.length || 1, U = O - D;
    this._ensureSpacers(H), this._rowPool || (this._rowPool = []);
    const K = this._hasInitialSeed, V = !K && !this._hasRowTemplate();
    if (K)
      this._showServerRows(v.slice(D, O)), this._setSpacers(x.topPadding, x.bottomPadding);
    else if (V)
      this._setSpacers(x.topPadding, x.bottomPadding), this._rowPool = this._rowsFor(v.slice(D, O), H), _t(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      P ? (this._growPool(U), this._shiftRowPool(D - F)) : this._assignPool(v, D, U), this._setSpacers(x.topPadding, x.bottomPadding);
      for (let J = 0; J < this._rowPool.length; J++) {
        const tt = this._rowPool[J], gt = D + J;
        if (J < U && gt < y) {
          tt.style.display && (tt.style.display = "");
          const Ft = v[gt];
          if (P && tt._ashlarRecord === Ft) continue;
          this._updateRow(tt, Ft);
        } else tt.style.display !== "none" && (tt.style.display = "none");
      }
    }
    this._selectable && (K ? this._restoreSelection() : this._updateSelectAll()), L !== T.offset && this._scroll.scrollBy(L - T.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let y = null, T = rt(this.dom, this.name + "-loading", "ashlar-table") || rt(this.dom, "table-loading", "ashlar-table");
    if (!T) {
      const L = this.dom.querySelector("template[data-ashlar-table-loading]");
      L && (T = document.importNode(L.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        y = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(v)), L.appendChild(T);
        const k = document.createElement("tr");
        k.appendChild(L), y = k;
      }
    y ? (y.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(y)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const v = this.ths.length || 1;
    let y = null, T = null;
    if (this.isDataDriven) {
      const L = this._lastTotal != null ? this._lastTotal : this._data.length, x = this.visibleCount === 0 && L > 0, D = x ? this.name + "-empty-filtered" : this.name + "-empty";
      if (T = rt(this.dom, D, "ashlar-table") || rt(this.dom, x ? "table-empty-filtered" : "table-empty", "ashlar-table"), !T) {
        const O = this.dom.querySelector("template[data-ashlar-table-empty]");
        if (O) {
          const F = x ? "search" : "initial", P = O.content.querySelector('[data-ashlar-table-empty-when="' + F + '"]') || O.content.firstElementChild;
          P && (T = document.importNode(P, !0));
        }
      }
    } else if (T = rt(this.dom, this.name + "-empty", "ashlar-table") || rt(this.dom, "table-empty", "ashlar-table"), !T) {
      const L = this.dom.querySelector("template[data-ashlar-table-empty]");
      L && (T = document.importNode(L.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        y = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(v)), L.appendChild(T);
        const k = document.createElement("tr");
        k.appendChild(L), y = k;
      }
    y ? (y.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(y)) : this.tbody.replaceChildren(), q(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._markHtmlRow = function(v, y) {
    if (v._ashlarRecord = y, y.id != null && m(v, "data-ashlar-table-row-id", String(y.id)), this._selectable) {
      const T = v.getAttribute("data-ashlar-table-row-id"), L = T !== null && this.selectedIds.has(T);
      v.classList.toggle("ashlar-row-selected", L);
      const k = v.querySelector("[data-ashlar-table-row-select]");
      k && k.checked !== L && (k.checked = L);
    }
  }, E.prototype._buildRow = function(v) {
    if (this._hasRowTemplate()) {
      const y = this._cloneRow();
      if (y)
        return this._bindRow(y, v), y;
    }
    if (v && v.html) {
      const y = b(v);
      return y && (y._ashlarHtml = v.html, y._ashlarHtmlKey = ve(v, "data-ashlar-table-row-id"), this._markHtmlRow(y, v)), y;
    }
    return yt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, E.prototype._rowsFor = function(v, y) {
    const T = this._hasRowTemplate(), L = T ? C(S(this.tbody)) : null, k = T ? null : I(this.tbody), x = [], D = [];
    let O = !1;
    for (let F = 0; F < v.length; F++) {
      const P = v[F];
      if (P === null) {
        D.push(this._buildPlaceholderRow(y));
        continue;
      }
      if (T) {
        const H = A(P);
        x.push(H);
        let U = L.take(H);
        U ? this._bindRow(U, P) : U = this._buildRow(P), U && D.push(U);
      } else if (P && P.html) {
        const H = ve(P, "data-ashlar-table-row-id");
        x.push(H);
        let U = null;
        if (H !== null) {
          const K = k.keyed.take(H);
          K && K._ashlarHtml === P.html && (U = K);
        } else {
          const K = k.unkeyed.get(P);
          K && K._ashlarHtml === P.html && (k.unkeyed.delete(P), U = K);
        }
        U || (U = b(P), U && (U._ashlarHtml = P.html, U._ashlarHtmlKey = H)), U && (this._markHtmlRow(U, P), D.push(U));
      } else O || (O = !0, yt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return we("ashlar-table", this.name, x, this.tbody), D;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    ur(this, "ashlar-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const v = this, y = this.dom;
    this._onCacheChange = function() {
      v._cache !== T || y.getAttribute("data-ashlar-table-source") !== v._boundSource || (v.totalCount = v._cache.grandTotal, v.visibleCount = v._cache.logicalTotal, v._lastTotal = v._cache.grandTotal, v.isLoaded = !0, v._initialLoaded = !0, v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(y, "ashlar-table:rendered", {
        table: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      }));
    }, this._renderBatch = Ot(this._onCacheChange);
    const T = this._cache = Dr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, k, x) {
        y.getAttribute("data-ashlar-table-source") === v._boundSource && q(y, "ashlar-table:request-data", {
          table: v.name,
          sort: L.sort,
          filters: L.filters,
          search: L.search,
          offset: k,
          limit: x,
          queryGen: v._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && ot(this._authoredVisibility, this._selectAllCheckbox, !0);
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
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && jt(this._authoredVisibility, this._selectAllCheckbox);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const v = this._cache.peek(), y = v ? this._buildRow(v) : null;
    if (!y || !this.tbody) return 0;
    this.tbody.appendChild(y);
    const T = y.offsetHeight || 40;
    return y.remove(), T;
  }, E.prototype._buildPlaceholderRow = function(v) {
    const y = document.createElement("tr");
    y.className = "ashlar-table__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._rowHeight + "px";
    const T = document.createElement("td");
    return T.setAttribute("colspan", v), y.appendChild(T), y;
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
    const T = this._scroll.metrics(), L = Ze(T.offset, T.height, this._rowHeight, y);
    if (L.start === this._vStart && L.end === this._vEnd) return;
    this._vStart = L.start, this._vEnd = L.end;
    const k = this.ths.length || 1, x = [];
    for (let D = L.start; D < L.end; D++) x.push(v.has(D) ? v.get(D) : null);
    this._ensureSpacers(k), this._setSpacers(L.topPadding, L.bottomPadding), _t(this.tbody, [this._topSpacer].concat(this._rowsFor(x, k), [this._bottomSpacer])), this._lockColumnWidths(), v.ensure(L.start, L.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-table-row]"), y = [];
    for (let L = 0; L < v.length; L++) {
      const k = v[L].getAttribute("data-ashlar-table-row-id");
      k != null && y.push(k);
    }
    const T = Wi(y, this.selectedIds);
    this._selectAllCheckbox.checked = T.isAllSelected, this._selectAllCheckbox.indeterminate = T.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const v = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let y = 0; y < v.length; y++) {
      const T = v[y].getAttribute("data-ashlar-table-row-id"), L = T != null && this.selectedIds.has(T);
      v[y].classList.toggle("ashlar-row-selected", L);
      const k = v[y].querySelector("[data-ashlar-table-row-select]");
      k && (k.checked = L);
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
      const T = y.target.closest("[data-ashlar-table-row-select]");
      if (!T) return;
      const L = T.closest("[data-ashlar-table-row]");
      if (!L) return;
      const k = L.getAttribute("data-ashlar-table-row-id");
      if (k == null) {
        T.checked = !1;
        return;
      }
      v.selectedIds = Zn(v.selectedIds, k, T.checked), L.classList.toggle("ashlar-row-selected", T.checked), v.selectedCount = v.selectedIds.size, v._updateSelectAll(), v._updateFooter(), q(v.dom, "ashlar-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const y = document.createElement("input");
      y.type = "checkbox";
      const T = v.dom.querySelector('[data-ashlar-table-dict="select-all"]'), L = v.dom.getAttribute("data-ashlar-table-select-all-label") || (T ? T.textContent.trim() : null) || "Select all";
      y.setAttribute("aria-label", L), this._selectAllCheckbox.appendChild(y), this._selectAllCheckbox = y, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const y = v._selectAllCheckbox.checked, T = v.tbody ? v.tbody.querySelectorAll("[data-ashlar-table-row]") : [], L = [];
      for (let k = 0; k < T.length; k++) {
        const x = T[k].getAttribute("data-ashlar-table-row-id"), D = T[k].querySelector("[data-ashlar-table-row-select]");
        x != null && (L.push(x), T[k].classList.toggle("ashlar-row-selected", y), D && (D.checked = y));
      }
      v.selectedIds = Ve(v.selectedIds, L, y), v.selectedCount = v.selectedIds.size, q(v.dom, "ashlar-table:select-all", {
        table: v.name,
        selected: y
      }), q(v.dom, "ashlar-table:select", {
        table: v.name,
        selectedIds: v.selectedIds,
        count: v.selectedCount
      }), v._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ot(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const y = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let T = 0; T < y.length; T++) {
        const L = y[T].querySelector("[data-ashlar-table-row-select]"), k = y[T].getAttribute("data-ashlar-table-row-id");
        L && L.checked && k != null && (v.selectedIds = Zn(v.selectedIds, k, !0), y[T].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), jt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = Ve(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const v = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let y = 0; y < v.length; y++) {
          v[y].classList.remove("ashlar-row-selected");
          const T = v[y].querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      for (let v = 0; v < this._data.length; v++) {
        const y = this._data[v] && this._data[v].el;
        if (y) {
          y.classList.remove("ashlar-row-selected");
          const T = y.querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, E.prototype._updateFooter = function() {
    let v = 0, y = 0;
    this.isDataDriven ? (v = this._lastTotal != null ? this._lastTotal : this._data.length, y = this.visibleCount) : (v = this._data.length, y = this._filteredData.length);
    const T = y < v;
    if (this._totalSpan && p(this._totalSpan, v), this._filteredSpan && p(this._filteredSpan, T ? y : null), this._filteredWrap && ot(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      p(this._selectedSpan, L > 0 ? L : null), this._selectedWrap && ot(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const v = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), v && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const y of Array.from(this._authoredVisibility.keys())) jt(this._authoredVisibility, y);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, E, "ashlar-table", {
    attributes: f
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
    const f = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!f) return;
    const d = f.tagName === "INPUT" || f.tagName === "TEXTAREA" ? f : f.querySelector('input[type="search"], input[type="text"], input');
    d && (g.preventDefault(), d.focus());
  });
  function a(g) {
    return !(g.hasAttribute("data-ashlar-search-hide") || g.hasAttribute("data-ashlar-filter-hide") || g.hidden || g.classList && g.classList.contains("hidden") || g.style && g.style.display === "none");
  }
  function l(g) {
    if (g._emptyEl) return g._emptyEl;
    const f = g.dom.querySelector("template[data-ashlar-table-empty]");
    if (!f) return null;
    const d = f.content.firstElementChild;
    if (!d) return null;
    const h = document.importNode(d, !0);
    h.setAttribute("data-ashlar-table-empty", ""), h.classList.add("hidden"), h.hidden = !0;
    const w = g.dom.querySelector("table");
    return w ? ((w.closest(".table-container") || w).insertAdjacentElement("afterend", h), g._emptyEl = h, h) : null;
  }
  function c(g) {
    const f = g.dom.querySelector("table");
    if (!f || f.hasAttribute("data-ashlar-table") || f.parentElement && f.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const h = l(g);
    if (!h) return;
    const w = f.querySelectorAll("tbody tr");
    let p = !1;
    for (let A = 0; A < w.length; A++) {
      const S = w[A];
      if (!S.hasAttribute("data-ashlar-table-empty") && a(S)) {
        p = !0;
        break;
      }
    }
    w.length > 0 && !p ? (h.classList.remove("hidden"), h.hidden = !1) : (h.classList.add("hidden"), h.hidden = !0);
  }
  function i(g) {
    const f = g.dom.querySelector("table");
    if (!f || f.hasAttribute("data-ashlar-table") || f.parentElement && f.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const h = f.querySelector("tbody") || f, w = new MutationObserver(function() {
      c(g);
    });
    w.observe(h, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), g._emptyObserver = w, c(g);
  }
  function s(g) {
    return this.dom = g, this._emptyEl = null, this._emptyObserver = null, u(this), i(this), this;
  }
  function o(g, f) {
    const d = f ? '[data-ashlar-search-for="' + f + '"]' : "[data-ashlar-search-for]", h = g.querySelector(d) || document.querySelector(d);
    return h ? h.tagName === "INPUT" || h.tagName === "TEXTAREA" ? h : h.querySelector("input, textarea") : null;
  }
  function r(g, f) {
    if (f) {
      const h = g.querySelectorAll('[data-ashlar-filter="' + f + '"]');
      if (h.length > 0) return h;
      const w = document.querySelectorAll('[data-ashlar-filter="' + f + '"]');
      if (w.length > 0) return w;
    }
    const d = g.querySelectorAll("[data-ashlar-filter]");
    return d.length > 0 ? d : document.querySelectorAll("[data-ashlar-filter]");
  }
  function u(g) {
    const f = g.dom;
    function d(h) {
      const w = h.target;
      if (w && w.hasAttribute && (w.hasAttribute("data-ashlar-table") || w.tagName === "TABLE")) return w;
      const p = h.detail && h.detail.targetId || w && w.id;
      if (!p) return null;
      const m = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(p) : p.replace(/(["\\])/g, "\\$1");
      return f.querySelector('[data-ashlar-table-source="' + m + '"]') || f.querySelector('[data-ashlar-table="' + m + '"]') || (f.id === p ? f : null) || document.getElementById(p);
    }
    g._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ashlar-table never sets this class itself.
      filter: function(h) {
        if (!h.detail) return;
        const w = d(h);
        if (!w) return;
        const p = h.detail.key, m = h.detail.values || [], A = w.querySelectorAll("th");
        for (let S = 0; S < A.length; S++)
          if ((A[S].getAttribute("data-ashlar-table-filter-col") || A[S].getAttribute("data-ashlar-filter-col") || A[S].getAttribute("data-ashlar-filter-key") || A[S].getAttribute("data-ashlar-field")) === p) {
            const I = A[S].querySelector("[data-ashlar-table-col-filter]");
            I && I.classList.toggle("ashlar-filter-active", m.length > 0);
            break;
          }
        c(g);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(h) {
        const w = h.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!w) return;
        const p = w.closest("[data-ashlar-table], table") || f.querySelector("[data-ashlar-table], table");
        if (!p) return;
        const m = p.ashlarTable && p.ashlarTable.name || p.id, A = p.querySelectorAll("th");
        for (let _ = 0; _ < A.length; _++) {
          const E = A[_].querySelector("[data-ashlar-table-col-filter]");
          E && E.classList.remove("ashlar-filter-active");
        }
        const S = p.getAttribute("data-ashlar-table-source") || p.id, C = S ? document.getElementById(S) || f.querySelector('[data-ashlar-data-coordinator="' + S + '"]') : null;
        if (C && C.hasAttribute("data-ashlar-search"))
          C.setAttribute("data-ashlar-search", "");
        else {
          const _ = o(f, S);
          _ && _.value !== "" && (_.value = "", _.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const I = C && C.hasAttribute("data-ashlar-data-coordinator") ? C : C && C.closest ? C.closest("[data-ashlar-data-coordinator]") : null;
        I && I.getAttribute("data-ashlar-data-coordinator-search") && I.setAttribute("data-ashlar-data-coordinator-search", "");
        const b = r(f, S);
        for (let _ = 0; _ < b.length; _++) {
          const E = b[_].querySelector("[data-ashlar-filter-reset]");
          if (!E) continue;
          const v = b[_].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!E.checked || v) && (E.checked = !0, E.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        p.ashlarTable && !p.hasAttribute("data-ashlar-table-source") && q(p, "ashlar-table:request-clear-filters", { table: m }), c(g);
      }
    }, f.addEventListener("ashlar-filter:change", g._handlers.filter), f.addEventListener("click", g._handlers.clear);
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, z(t, e, s, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(b) {
    var _;
    (_ = b[e]) == null || _._syncSource();
  }
  function s(b) {
    const _ = b[e];
    _ && (_._selectable ? _._enableSelection() : _._disableSelection());
  }
  function o(b) {
    const _ = b[e];
    if (!_ || !_.isDataDriven || b.getAttribute("data-ashlar-list-source") !== _._boundSource) return;
    const E = b.hasAttribute("data-ashlar-list-window");
    E && !_._windowed ? (_._queryGen++, _._data = [], _._filteredData = [], _._hasInitialSeed = !1, _._enterWindowedMode(), _._kickWindowInitial()) : !E && _._windowed ? _._exitWindowedMode() : E && _._windowed && _._cache.configure({ windowSize: _._windowSize });
  }
  function r(b) {
    const _ = b[e];
    !_ || !_.isDataDriven || !_._windowed || !_._cache || _._cache.configure({ pageSize: _._windowPage });
  }
  function u(b) {
    const _ = b[e];
    !_ || !_.isDataDriven || !_._windowed || !_._cache || _._cache.configure({ threshold: _._windowThreshold });
  }
  function g(b) {
    const _ = b[e];
    !_ || !_.isDataDriven || !_._windowed || !_._cache || !(_._declaredTotal >= 0) || _._cache.setGrandTotal(_._declaredTotal);
  }
  const f = {
    "data-ashlar-list": { prop: "name", type: "string", read: Q, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: kt, effect: s, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: o, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: u, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, d = Y(f);
  function h(b, _) {
    if (b == null || isNaN(b)) return "";
    try {
      return new Intl.NumberFormat(Z(_)).format(b);
    } catch {
      return String(b);
    }
  }
  function w(b) {
    if (!b) return 0;
    const _ = getComputedStyle(b), E = parseFloat(_.marginTop) || 0, v = parseFloat(_.marginBottom) || 0;
    return b.offsetHeight + E + v;
  }
  function p(b) {
    return Array.from(b.children).filter((_) => _.tagName === "TEMPLATE");
  }
  function m(b) {
    return Array.from(b.children).filter((_) => _.tagName !== "TEMPLATE" && !_.classList.contains("ashlar-list__spacer"));
  }
  function A(b) {
    return b.id == null ? null : String(b.id);
  }
  function S(b, _) {
    let E = null;
    for (const v in _)
      (!(v in b) || b[v] !== _[v]) && (E || (E = {}), E[v] = _[v]);
    for (const v in b)
      if (!(v in _) || _[v] === void 0 && b[v] !== void 0) return !1;
    return E;
  }
  function C(b, _) {
    if (!b || !_ || typeof _ != "object") return !1;
    for (const E in _)
      if (E !== "html" && _[E] != null != (b[E] != null))
        return !1;
    for (const E in b)
      if (E !== "html" && _[E] != null != (b[E] != null))
        return !1;
    return !0;
  }
  function I(b) {
    this.dom = b, this._authoredVisibility = /* @__PURE__ */ new Map(), X(this, b, d), this.tbody = b.querySelector("[data-ashlar-list-body]") || b, this._boundSource = b.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = b.querySelector("[data-ashlar-list-total]"), this._filteredSpan = b.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== b ? this._filteredSpan.parentElement : null), this._selectedSpan = b.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== b ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const _ = this;
    return this._onSetSearch = function(E) {
      const v = (E.detail && E.detail.query != null ? E.detail.query : E.detail && E.detail.term != null ? E.detail.term : "").trim();
      if (_.isDataDriven)
        _.currentSearch = v, q(b, "ashlar-list:search", {
          list: _.name,
          query: _.currentSearch
        }), _._requestData();
      else {
        const y = v.toLowerCase();
        if (y === _._searchTerm) return;
        _._searchTerm = y, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(b, "ashlar-list:filter", {
          term: _._searchTerm,
          matched: _._filteredData.length,
          total: _._data.length
        });
      }
    }, b.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(E) {
      E.preventDefault(), _._onSetSearch(E);
    }, b.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      _.isDataDriven ? (_.currentFilters = {}, _.currentSearch = "", q(b, "ashlar-list:clear-filters", { list: _.name }), _._requestData()) : (_._searchTerm = "", _._filters = {}, _._sortField = null, _._sortDir = null, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(b, "ashlar-list:filter", {
        term: "",
        matched: _._filteredData.length,
        total: _._data.length
      }));
    }, b.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      _._selectableActive && (_.selectedIds.clear(), _._restoreSelection(), _._updateFooter(), q(b, "ashlar-list:select", { list: _.name, selectedIds: _.selectedIds, count: 0 }));
    }, b.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = m(this.tbody)), this._bindSourceMode(!0), this;
  }
  I.prototype._bindSourceMode = function(b) {
    const _ = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(v) {
      const y = v.detail || {};
      if (E.getAttribute("data-ashlar-list-source") !== _._boundSource || Kt(_, y)) return;
      const T = y.data || [], L = y.total != null ? y.total : T.length;
      if (_._hasInitialSeed && !_.isLoaded && T.length === 0 && L === 0)
        return;
      const k = typeof y.search == "string" ? y.search : _.currentSearch;
      if (_._windowed) {
        _._cache.ingest(y) && (_._resultSearch = k, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"));
        return;
      }
      _._resultSearch = k, _._data = T, _._lastTotal = L, _._lastFiltered = y.filtered != null ? y.filtered : _._data.length, _.totalCount = _._lastTotal, _.visibleCount = _._lastFiltered, _.isLoaded = !0, _._initialLoaded = !0, _._hasInitialSeed = !1, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"), _._vStart = -1, _._vEnd = -1, _._applyFilterAndSort(), _._render(), _._updateFooter(), q(E, "ashlar-list:rendered", {
        list: _.name,
        total: _.totalCount,
        visible: _.visibleCount
      });
    }, E.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(v) {
      if (E.getAttribute("data-ashlar-list-source") !== _._boundSource || Kt(_, v.detail)) return;
      const y = !!(v.detail && v.detail.loading);
      y && _._windowed && _._initialLoaded || (E.classList.toggle("ashlar-list--loading", y), E.setAttribute("aria-busy", y ? "true" : "false"), y && !_._initialLoaded && (_.isLoaded = !1));
    }, E.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(v) {
      E.getAttribute("data-ashlar-list-source") !== _._boundSource || Kt(_, v.detail) || !_._windowed || !_._cache || _._cache.release(v.detail && v.detail.offset);
    }, E.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !_._windowed || !_._cache || _._cache.revalidate();
    }, E.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !_._windowed || !_._cache || _._requestData();
    }, E.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(v) {
      !v.detail || v.detail.field == null || (v.preventDefault(), _.currentSort = v.detail.direction === "none" ? null : { field: v.detail.field, direction: v.detail.direction }, _._requestData());
    }, E.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(v) {
      if (v.target.closest("[data-ashlar-item-select]") || v.target.closest("[data-ashlar-item-action]") || v.target.closest("a") || v.target.closest("button") || v.ctrlKey || v.metaKey || v.button === 1) return;
      const y = v.target.closest("[data-ashlar-item]");
      if (!y) return;
      const T = y.getAttribute("data-ashlar-item-id"), L = y._ashlarRecord || {};
      q(E, "ashlar-list:item-click", {
        list: _.name,
        id: T,
        record: L
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(v) {
      const y = v.target.closest("[data-ashlar-item-action]");
      if (!y) return;
      const T = y.closest("[data-ashlar-item]");
      if (!T) return;
      const L = y.getAttribute("data-ashlar-item-action"), k = T.getAttribute("data-ashlar-item-id"), x = T._ashlarRecord || {};
      q(E, "ashlar-list:item-action", {
        list: _.name,
        id: k,
        action: L,
        record: x
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), b && m(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(E, "ashlar-list:request-data", {
      queryGen: _._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, m(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      m(_.tbody).length > 0 && (_._emptyObserver.disconnect(), _._emptyObserver = null, _._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(v) {
      if (v.preventDefault(), !v.detail) return;
      const y = v.detail.key, T = v.detail.values || [];
      if (y) {
        if (T.length === 0)
          delete _._filters[y];
        else {
          const L = [];
          for (let k = 0; k < T.length; k++)
            L.push(T[k].toLowerCase());
          _._filters[y] = L;
        }
        _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(E, "ashlar-list:filter", {
          term: _._searchTerm,
          matched: _._filteredData.length,
          total: _._data.length
        });
      }
    }, E.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(v) {
      if (!v.detail || v.detail.field == null) return;
      v.preventDefault();
      const y = v.detail.direction === "none" ? null : v.detail.direction;
      _._sortField = y === null ? null : v.detail.field, _._sortDir = y, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(E, "ashlar-list:sorted", {
        field: _._sortField,
        direction: v.detail && v.detail.direction,
        matched: _._filteredData.length,
        total: _._data.length
      });
    }, E.addEventListener("ashlar-sort:change", this._onSort));
  }, I.prototype._syncSource = function() {
    const b = this.dom.getAttribute("data-ashlar-list-source");
    b !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(_) {
      return _.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = b, this.isDataDriven = b !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, I.prototype._parseChildren = function() {
    const b = m(this.tbody);
    this._data = [], b.length > 0 && (this._itemHeight = w(b[0]) || 50);
    for (let _ = 0; _ < b.length; _++) {
      const E = b[_], v = E.getAttribute("data-ashlar-item-id") || E.getAttribute("id"), y = E.textContent.trim().toLowerCase();
      let T = null;
      if (this.isDataDriven) {
        T = {}, v != null && (T.id = v);
        const D = E.querySelectorAll("[data-ashlar-list-field]");
        for (let O = 0; O < D.length; O++) {
          const F = D[O], P = F.getAttribute("data-ashlar-list-field");
          P && (T[P] = wt(F));
        }
      }
      const L = {}, k = E.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let D = 0; D < k.length; D++) {
        const O = k[D], F = O.getAttribute("data-ashlar-list-field") || O.getAttribute("data-ashlar-field");
        F && (L[F] = wt(O));
      }
      for (let D = 0; D < E.attributes.length; D++) {
        const O = E.attributes[D];
        if (O.name.startsWith("data-") && !O.name.startsWith("data-ashlar-")) {
          const F = O.name.slice(5);
          F && (L[F] = O.value);
        }
      }
      const x = {
        id: v,
        searchText: y,
        fields: L,
        ...T || {},
        el: E,
        html: E.outerHTML
      };
      E._ashlarRecord = x, this._data.push(x);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, I.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const b = this._searchTerm, _ = b ? b.split(/\s+/).filter(Boolean) : [], E = this._filters || {}, v = Object.keys(E).length > 0;
      if (_.length === 0 && !v ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(y) {
        if (_.length > 0 && !_.every(function(L) {
          return y.searchText && y.searchText.indexOf(L) !== -1;
        }))
          return !1;
        if (v)
          for (const T in E) {
            const L = E[T];
            if (L && L.length > 0) {
              const k = y.fields && y.fields[T] !== void 0 ? y.fields[T] : y[T] !== void 0 ? y[T] : null, x = k != null ? String(k).toLowerCase() : "";
              if (L.indexOf(x) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const y = this._sortField, T = this._sortDir === "desc" ? -1 : 1, L = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(D) {
          return D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y];
        }), x = Oe(k);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[y] !== void 0 ? D.fields[y] : D[y], P = O.fields && O.fields[y] !== void 0 ? O.fields[y] : O[y];
          return Me(F, P, x, L) * T;
        });
      }
    }
  }, I.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const b = this._lastTotal, _ = this.visibleCount;
        if (b === 0 || this._filteredData.length === 0 || _ === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const b = this._filteredData.length;
        b === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : b > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, I.prototype._renderAll = function() {
    const b = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const _ = this._itemsFor(this._filteredData);
      ke(this.tbody, function() {
        b._mount(_, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const _ = this._filteredData, E = [];
      for (let v = 0; v < _.length; v++) {
        const y = _[v].el || this._parseHtmlItem(_[v].html);
        y && (_[v].el = y, y._ashlarRecord = _[v], E.push(y));
      }
      ke(this.tbody, function() {
        b._mount(E, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, I.prototype._spacer = function(b, _) {
    if (_ <= 0) return null;
    let E = this[b];
    return E || (E = this[b] = document.createElement(this.isUl ? "li" : "div"), E.className = "ashlar-list__spacer", E.setAttribute("aria-hidden", "true")), E.style.height = _ + "px", E;
  }, I.prototype._mount = function(b, _, E) {
    const v = p(this.tbody), y = this._spacer("_spacerTop", _), T = this._spacer("_spacerBottom", E);
    y && v.push(y);
    for (let L = 0; L < b.length; L++) v.push(b[L]);
    T && v.push(T), _t(this.tbody, v);
  }, I.prototype._readGridLayout = function() {
    const b = getComputedStyle(this.tbody), _ = b.gridTemplateColumns;
    let E = 1;
    if (_ && _ !== "none") {
      const y = _.trim().split(/\s+/).filter(Boolean);
      y.length > 0 && (E = y.length);
    }
    const v = parseFloat(b.rowGap);
    return { columns: E, rowGap: isNaN(v) ? 0 : v };
  }, I.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let b = this.tbody.querySelector("[data-ashlar-item]");
      if (b) {
        this._itemHeight = w(b) || 50;
        return;
      }
      const _ = this._windowed ? this._cache.peek() : this._data[0];
      _ ? b = this._buildItem(_) : this._windowed && (b = this._buildPlaceholderItem()), b && (this._mount([b], 0, 0), this._itemHeight = w(b) || 50, this._mount([], 0, 0));
    } else {
      const b = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      b && (this._itemHeight = w(b) || 50);
    }
  }, I.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const b = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = Nr({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        b._windowed ? b._renderWindowed() : b._renderVirtual();
      },
      onResize: function() {
        b._itemHeight = 0, b._measureItemHeight(), b._vStart = -1, b._vEnd = -1;
      }
    });
  }, I.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, I.prototype._nextWindow = function(b) {
    const _ = this._scroll.metrics(), E = this._readGridLayout(), v = Ze(_.offset, _.height, this._itemHeight + E.rowGap, b, Or, E.columns);
    return v.start === this._vStart && v.end === this._vEnd ? null : (this._vStart = v.start, this._vEnd = v.end, v);
  }, I.prototype._renderVirtual = function() {
    const b = this._filteredData;
    if (!this._itemHeight || !b.length) return;
    const _ = this._nextWindow(b.length);
    if (_)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(b.slice(_.start, _.end)), _.topPadding, _.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const E = [];
        for (let v = _.start; v < _.end; v++) {
          const y = b[v].el || this._parseHtmlItem(b[v].html);
          y && (b[v].el = y, y._ashlarRecord = b[v], E.push(y));
        }
        this._mount(E, _.topPadding, _.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, I.prototype._buildPlaceholderItem = function() {
    const b = document.createElement(this.isUl ? "li" : "div");
    return b.className = "ashlar-list__placeholder", b.setAttribute("aria-hidden", "true"), b.style.height = this._itemHeight + "px", b;
  }, I.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const b = this._nextWindow(this._cache.logicalTotal);
    if (!b) return;
    const _ = [];
    for (let E = b.start; E < b.end; E++) _.push(this._cache.has(E) ? this._cache.get(E) : null);
    this._mount(this._itemsFor(_), b.topPadding, b.bottomPadding), this._cache.ensure(b.start, b.end);
  }, I.prototype._showEmptyState = function() {
    let b = null;
    if (this.isDataDriven) {
      const _ = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount === 0 && _ > 0, y = v ? this.name + "-empty-filtered" : this.name + "-empty";
      if (b = rt(this.dom, y, "ashlar-list"), !b) {
        const T = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (T) {
          const L = v ? "search" : "initial", k = T.content.querySelector(`[data-ashlar-empty-when="${L}"]`) || T.content.firstElementChild;
          k && (b = document.importNode(k, !0));
        }
      }
    } else {
      const _ = this.dom.querySelector(`template[${n}]`);
      if (_) {
        const E = _.content.firstElementChild;
        E && (b = document.importNode(E, !0));
      }
    }
    if (b)
      if (b.tagName === "LI" || b.tagName === "TR")
        this._mount([b], 0, 0);
      else {
        const _ = document.createElement(this.isUl ? "li" : "div");
        _.appendChild(b), this._mount([_], 0, 0);
      }
    else
      this._mount([], 0, 0);
    q(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, I.prototype._hasRowTemplate = function() {
    const b = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(b + ", template[data-ashlar-item]") || document.querySelector(b));
  }, I.prototype._parseHtmlItem = function(b) {
    if (!b) return null;
    const _ = document.createElement(this.isUl ? "ul" : "div");
    return _.innerHTML = b, _.firstElementChild;
  }, I.prototype._itemsFor = function(b) {
    const _ = this._hasRowTemplate(), E = Wt(), v = Wt(), y = /* @__PURE__ */ new Map(), T = Wt();
    for (let x = this.tbody.firstElementChild; x; x = x.nextElementSibling)
      x._ashlarTokens ? E.add(A(x._ashlarSeen), x) : x._ashlarHtml !== void 0 ? x._ashlarHtmlKey !== null ? v.add(x._ashlarHtmlKey, x) : x._ashlarRecord && y.set(x._ashlarRecord, x) : x._ashlarGenerated && T.add(A(x._ashlarSeen), x);
    const L = [], k = [];
    for (let x = 0; x < b.length; x++) {
      const D = b[x];
      if (D === null) {
        k.push(this._buildPlaceholderItem());
        continue;
      }
      if (_) {
        const O = A(D);
        L.push(O);
        const F = E.take(O), P = F && this._reuseItem(F, D) || this._buildTemplateItem(D);
        P && k.push(P);
      } else if (D && D.html) {
        const O = ve(D, "data-ashlar-item-id");
        L.push(O);
        let F = null;
        if (O !== null) {
          const P = v.take(O);
          P && P._ashlarHtml === D.html && (F = P);
        } else {
          const P = y.get(D);
          P && P._ashlarHtml === D.html && (y.delete(D), F = P);
        }
        F || (F = this._parseHtmlItem(D.html), F && (F._ashlarHtml = D.html, F._ashlarHtmlKey = O)), F && (this._markHtmlItem(F, D), k.push(F));
      } else {
        const O = A(D);
        L.push(O);
        const F = T.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && k.push(P);
      }
    }
    return we("ashlar-list", this.name, L, this.tbody), k;
  }, I.prototype._reuseItem = function(b, _) {
    const E = S(b._ashlarSeen, _);
    return E === !1 ? null : (E !== null && (Qe(b._ashlarTokens, _), it(b, E)), this._markItem(b, _), b);
  }, I.prototype._reuseGeneratedItem = function(b, _) {
    if (!C(b._ashlarSeen, _)) return null;
    const E = S(b._ashlarSeen, _);
    return E === !1 ? null : (E !== null && it(b, E), this._markItem(b, _), b);
  }, I.prototype._buildTemplateItem = function(b) {
    let _ = rt(this.dom, this.name + "-row", "ashlar-list");
    if (!_) {
      const v = this.dom.querySelector("template[data-ashlar-item]");
      v && (_ = document.importNode(v.content, !0));
    }
    const E = _ ? _.querySelector("[data-ashlar-item]") || _.firstElementChild : null;
    return E ? (E._ashlarTokens = yr(E), Qe(E._ashlarTokens, b), it(E, b), this._markItem(E, b), E) : null;
  }, I.prototype._buildGeneratedItem = function(b) {
    const _ = document.createElement(this.isUl ? "li" : "div");
    if (_.setAttribute("data-ashlar-item", ""), _._ashlarGenerated = !0, b && typeof b == "object") {
      for (const E in b)
        if (E !== "html" && b[E] != null) {
          const v = document.createElement("span");
          v.setAttribute("data-ashlar-field", E), v.textContent = String(b[E]), _.appendChild(v);
        }
    }
    return this._markItem(_, b), _;
  }, I.prototype._buildItem = function(b) {
    if (this._hasRowTemplate()) {
      const _ = this._buildTemplateItem(b);
      if (_) return _;
    }
    if (b && b.html) {
      const _ = this._parseHtmlItem(b.html);
      return _ && (_._ashlarHtml = b.html, _._ashlarHtmlKey = ve(b, "data-ashlar-item-id"), this._markHtmlItem(_, b)), _;
    }
    return this._buildGeneratedItem(b);
  }, I.prototype._markItem = function(b, _) {
    b._ashlarRecord = _, (b._ashlarTokens || b._ashlarGenerated) && (b._ashlarSeen = Object.assign({}, _));
    const E = A(_);
    if (E === null ? b.removeAttribute("data-ashlar-item-id") : b.getAttribute("data-ashlar-item-id") !== E && b.setAttribute("data-ashlar-item-id", E), this._selectable) {
      const v = E !== null && this.selectedIds.has(E);
      b.classList.toggle("ashlar-item-selected", v);
      const y = b.querySelector("[data-ashlar-item-select]");
      y && y.checked !== v && (y.checked = v);
    }
  }, I.prototype._markHtmlItem = function(b, _) {
    if (b._ashlarRecord = _, _.id != null) {
      const E = String(_.id);
      b.getAttribute("data-ashlar-item-id") !== E && b.setAttribute("data-ashlar-item-id", E);
    }
    if (this._selectable) {
      const E = b.getAttribute("data-ashlar-item-id"), v = E !== null && this.selectedIds.has(E);
      b.classList.toggle("ashlar-item-selected", v);
      const y = b.querySelector("[data-ashlar-item-select]");
      y && y.checked !== v && (y.checked = v);
    }
  }, I.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const b = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let _ = 0; _ < b.length; _++) {
      const E = b[_].getAttribute("data-ashlar-item-id"), v = E != null && this.selectedIds.has(String(E));
      b[_].classList.toggle("ashlar-item-selected", v);
      const y = b[_].querySelector("[data-ashlar-item-select]");
      y && (y.checked = v);
    }
    this._updateSelectAll();
  }, I.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const b = this;
    this._onSelectionChange = function(_) {
      const E = _.target.closest("[data-ashlar-item-select]");
      if (!E) return;
      const v = E.closest("[data-ashlar-item]");
      if (!v) return;
      const y = v.getAttribute("data-ashlar-item-id");
      if (y == null) {
        E.checked = !1;
        return;
      }
      E.checked ? (b.selectedIds.add(String(y)), v.classList.add("ashlar-item-selected")) : (b.selectedIds.delete(String(y)), v.classList.remove("ashlar-item-selected")), b._updateSelectAll(), b._updateFooter(), q(b.dom, "ashlar-list:select", {
        list: b.name,
        selectedIds: b.selectedIds,
        count: b.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const _ = b._selectAllCheckbox.checked, E = b.tbody.querySelectorAll("[data-ashlar-item]");
      for (let v = 0; v < E.length; v++) {
        const y = E[v], T = y.getAttribute("data-ashlar-item-id"), L = y.querySelector("[data-ashlar-item-select]");
        T != null && (_ ? (b.selectedIds.add(String(T)), y.classList.add("ashlar-item-selected")) : (b.selectedIds.delete(String(T)), y.classList.remove("ashlar-item-selected")), L && (L.checked = _));
      }
      q(b.dom, "ashlar-list:select-all", { list: b.name, selected: _ }), q(b.dom, "ashlar-list:select", {
        list: b.name,
        selectedIds: b.selectedIds,
        count: b.selectedIds.size
      }), b._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ot(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, I.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), jt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const b = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let _ = 0; _ < b.length; _++) {
          b[_].classList.remove("ashlar-item-selected");
          const E = b[_].querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      for (let b = 0; b < this._data.length; b++) {
        const _ = this._data[b] && this._data[b].el;
        if (_) {
          _.classList.remove("ashlar-item-selected");
          const E = _.querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, I.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const b = this.tbody.querySelectorAll("[data-ashlar-item]");
    let _ = !0, E = !1;
    for (let v = 0; v < b.length; v++) {
      const y = b[v].getAttribute("data-ashlar-item-id");
      if (y != null && (E = !0, !this.selectedIds.has(y))) {
        _ = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = E && _;
  }, I.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    ur(this, "ashlar-list:request-data", "list");
  }, I.prototype._enterWindowedMode = function() {
    const b = this, _ = this.dom;
    this._onCacheChange = function() {
      b._cache !== E || _.getAttribute("data-ashlar-list-source") !== b._boundSource || (b.totalCount = b._cache.grandTotal, b.visibleCount = b._cache.logicalTotal, b._lastTotal = b._cache.grandTotal, b.isLoaded = !0, b._initialLoaded = !0, b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), q(_, "ashlar-list:rendered", {
        list: b.name,
        total: b.totalCount,
        visible: b.visibleCount
      }));
    }, this._renderBatch = Ot(this._onCacheChange);
    const E = this._cache = Dr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(v, y, T) {
        _.getAttribute("data-ashlar-list-source") === b._boundSource && q(_, "ashlar-list:request-data", {
          list: b.name,
          sort: v.sort,
          filters: v.filters,
          search: v.search,
          offset: y,
          limit: T,
          queryGen: b._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && ot(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, I.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const b = this._declaredTotal, _ = b > 0 ? b : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: _,
        filtered: _
      });
    } else
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, I.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && jt(this._authoredVisibility, this._selectAllCheckbox);
  }, I.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, I.prototype._updateFooter = function() {
    let b = 0, _ = 0;
    this.isDataDriven ? (b = this._lastTotal != null ? this._lastTotal : this._data.length, _ = this.visibleCount) : (b = this._data.length, _ = this._filteredData.length);
    const E = _ < b;
    if (this._totalSpan && (this._totalSpan.textContent = h(b, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? h(_, this.dom) : ""), this._filteredWrap && ot(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const v = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = v > 0 ? h(v, this.dom) : "", this._selectedWrap && ot(this._authoredVisibility, this._selectedWrap, v === 0);
    }
  }, I.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, I.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const b = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), b && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const _ of Array.from(this._authoredVisibility.keys())) jt(this._authoredVisibility, _);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, I, "ashlar-list", {
    attributes: f
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(f) {
    const d = f[e];
    d && g.call(d);
  }
  const a = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, l = "http://www.w3.org/2000/svg", c = 36, i = 16, s = 2 * Math.PI * i;
  function o(f) {
    return this.dom = f, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, u.call(this), g.call(this), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(f, d) {
    const h = document.createElementNS(l, f);
    for (const [w, p] of Object.entries(d))
      h.setAttribute(w, p);
    return h;
  }
  function u() {
    this.svg = r("svg", {
      viewBox: "0 0 " + c + " " + c,
      width: c,
      height: c
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: c / 2,
      cy: c / 2,
      r: i,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: c / 2,
      cy: c / 2,
      r: i,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": s,
      "stroke-dashoffset": s,
      transform: "rotate(-90 " + c / 2 + " " + c / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function g() {
    const f = this.dom.getAttribute("data-ashlar-circular-progress"), d = this.dom.getAttribute("data-ashlar-circular-progress-max"), h = Kr(f, d || 100), w = s - h.percentage / 100 * s;
    this.progressCircle.setAttribute("stroke-dashoffset", w);
    const p = this.dom.getAttribute("data-ashlar-circular-progress-label"), m = p !== null ? p : Math.round(h.percentage) + "%";
    this.labelEl.textContent = m, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(h.min)), this.dom.setAttribute("aria-valuemax", String(h.max)), this.dom.setAttribute("aria-valuenow", String(h.clampedValue)), this.dom.setAttribute("aria-valuetext", m), q(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: h.value,
      max: h.max,
      percentage: h.percentage
    });
  }
  z(t, e, o, "ashlar-circular-progress", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-sortable": { effect: c, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function l(i) {
    this.dom = i, this.isEnabled = i.getAttribute(t) !== "disabled", this._dragging = null, i.setAttribute("aria-roledescription", "sortable list");
    const s = this;
    return this._onPointerDown = function(o) {
      s.isEnabled && s._handlePointerDown(o);
    }, i.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(o) {
      const r = o.target.closest("[" + n + "]");
      !r || !i.contains(r) || (o.preventDefault(), o.stopPropagation());
    }, i.addEventListener("click", this._onHandleClick, !0), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, l.prototype._handlePointerDown = function(i) {
    let s = i.target.closest("[" + n + "]"), o;
    if (s) {
      for (o = s; o && o.parentElement !== this.dom; )
        o = o.parentElement;
      if (!o || o.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (o = i.target; o && o.parentElement !== this.dom; )
        o = o.parentElement;
      if (!o || o.parentElement !== this.dom) return;
      s = o;
    }
    const u = Array.from(this.dom.children).indexOf(o);
    if (G(this.dom, "ashlar-sortable:before-drag", {
      item: o,
      index: u
    }).defaultPrevented) return;
    i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation(), s.setPointerCapture(i.pointerId), this._dragging = o, o.classList.add("ashlar-sortable--dragging"), o.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), q(this.dom, "ashlar-sortable:drag-start", {
      item: o,
      index: u
    });
    const f = this;
    let d = null, h = null;
    const w = function(m) {
      h = m, !d && (d = requestAnimationFrame(function() {
        d = null, h && f._handlePointerMove(h);
      }));
    }, p = function(m) {
      d && (cancelAnimationFrame(d), d = null), f._handlePointerEnd(m), s.removeEventListener("pointermove", w), s.removeEventListener("pointerup", p), s.removeEventListener("pointercancel", p);
    };
    s.addEventListener("pointermove", w), s.addEventListener("pointerup", p), s.addEventListener("pointercancel", p);
  }, l.prototype._handlePointerMove = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const s = Array.from(this.dom.children), o = this._dragging;
    let r = null, u = null;
    for (let g = 0; g < s.length; g++) {
      const f = s[g];
      if (f === o) continue;
      const d = f.getBoundingClientRect(), h = d.top + d.height / 2;
      if (i.clientY >= d.top && i.clientY < h) {
        r = f, u = "before";
        break;
      } else if (i.clientY >= h && i.clientY <= d.bottom) {
        r = f, u = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === u)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = u;
      for (let g = 0; g < s.length; g++) {
        const f = s[g];
        f !== r && (f.classList.contains("ashlar-sortable--drop-before") && f.classList.remove("ashlar-sortable--drop-before"), f.classList.contains("ashlar-sortable--drop-after") && f.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const g = u === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", f = u === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(f) && r.classList.remove(f), r.classList.contains(g) || r.classList.add(g);
      }
    }
  }, l.prototype._handlePointerEnd = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const s = this._dragging, o = Array.from(this.dom.children), r = o.indexOf(s);
    let u = null, g = null;
    for (const f of o) {
      if (f.classList.contains("ashlar-sortable--drop-before")) {
        u = f, g = "before";
        break;
      }
      if (f.classList.contains("ashlar-sortable--drop-after")) {
        u = f, g = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const f of o)
      f.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (s.classList.remove("ashlar-sortable--dragging"), s.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), u && u !== s) {
      g === "before" ? this.dom.insertBefore(s, u) : this.dom.insertBefore(s, u.nextElementSibling);
      const d = Array.from(this.dom.children).indexOf(s);
      q(this.dom, "ashlar-sortable:reordered", {
        item: s,
        oldIndex: r,
        newIndex: d
      });
    }
    this._dragging = null;
  };
  function c(i) {
    const s = i[e];
    if (!s) return;
    const o = i.getAttribute(t) !== "disabled";
    o !== s.isEnabled && (s.isEnabled = o, q(i, o ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: i }));
  }
  z(t, e, l, "ashlar-sortable", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: s, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: o, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function c(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return j("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const u of [this.available, this.selected])
      for (const g of u.children)
        this._initial.push(g);
    return this.sync(), this._form = r.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, c.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, c.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, c.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let g = 0; g < r.length; g++)
      this._initial.includes(r[g]) || this._initial.push(r[g]);
    let u = 0;
    for (let g = 0; g < this._initial.length; g++) {
      const f = this._initial[g];
      if (!f.isConnected) continue;
      const d = f.querySelector('input[type="checkbox"]');
      if (!d) continue;
      let h;
      d.checked ? this.max === null || u < this.max ? (h = this.selected, u++) : (d.checked = !1, h = this.available) : h = this.available, h.appendChild(f);
    }
  }, c.prototype._onFormReset = function(r) {
    const u = this;
    setTimeout(function() {
      u._destroyed || r.defaultPrevented || u.sync();
    }, 0);
  }, c.prototype._onChange = function(r) {
    const u = r.target.closest('input[type="checkbox"]');
    if (!u) return;
    const g = u.closest("li");
    if (!g) return;
    const f = g.parentElement;
    if (f !== this.available && f !== this.selected) return;
    if (!this.isEnabled) {
      u.checked = !u.checked;
      return;
    }
    const d = u.checked ? this.selected : this.available;
    if (f === d) return;
    if (d === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      u.checked = !u.checked, q(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: g,
        checkbox: u,
        count: this.selected.children.length
      });
      return;
    }
    const h = { item: g, from: f, to: d, checkbox: u };
    if (G(this.dom, "ashlar-picklist:before-move", h).defaultPrevented) {
      u.checked = !u.checked;
      return;
    }
    const w = document.activeElement === u;
    d.appendChild(g), w && u.focus(), q(this.dom, "ashlar-picklist:move", h);
  };
  function i(r) {
    const u = r.getAttribute(a);
    if (u === null || u === "") return null;
    const g = parseInt(u, 10);
    return isNaN(g) || g < 0 ? null : g;
  }
  function s(r) {
    const u = r[e];
    if (!u) return;
    const g = r.getAttribute(t) !== "disabled";
    g !== u.isEnabled && (u.isEnabled = g, q(r, g ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function o(r) {
    const u = r[e];
    u && (u.max = i(r));
  }
  z(t, e, c, "ashlar-picklist", {
    attributes: l
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function c(g, f, d) {
    return g.getAttribute(f) || d;
  }
  function i(g, f, d) {
    const h = parseFloat(g.getAttribute(f));
    return isNaN(h) || h <= 0 ? d : h;
  }
  function s(g) {
    const f = document.createElement("span");
    return f.setAttribute(a, ""), f.setAttribute("role", "alert"), f.textContent = g, f;
  }
  const o = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: c, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (g, f) => g.getAttribute(f) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Y(o);
  function u(g) {
    this.dom = g, X(this, g, r), this.revertTimer = null, this._submitted = !1, this.idleEl = g.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = g.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : g.textContent.trim();
    const f = this;
    return this._onClick = function(d) {
      if (!Dt(d))
        if (!f.confirming)
          d.preventDefault(), d.stopImmediatePropagation(), f._enterConfirm();
        else {
          if (f._submitted) return;
          f._submitted = !0, f._reset();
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
      g && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = g.getAttribute("href"), g.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(s(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, u.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const g = this, f = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      g._reset();
    }, f);
  }, u.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const g = this.dom.querySelector("svg.ashlar-icon use");
      g && this.originalIconHref && g.setAttribute("href", this.originalIconHref);
      const f = this.dom.querySelector("[" + a + "]");
      f && f.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, z(t, e, u, "ashlar-confirm", {
    attributes: o
  });
})();
function er(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function pe(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function Vi(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
}
function nr(t, e) {
  return t < e;
}
function rr(t, e) {
  return t > e;
}
function Gi(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const l = /\[(\d+)\]/g;
    for (let c = 0; c < t.length; c++) {
      const i = t[c];
      if (typeof i != "string") continue;
      l.lastIndex = 0;
      let s;
      for (; (s = l.exec(i)) !== null; ) {
        const o = parseInt(s[1], 10);
        o > n && (n = o);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
}
function $i(t) {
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
function Qi(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let a = e.length - 1; a >= 0; a--) {
    const l = e[a].slice(1, -1);
    if (l !== "" && !/^\d+$/.test(l))
      return l;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function Xi(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", l = t.indexOf(a);
  return l === -1 ? t : t.slice(0, l) + "[" + n + "]" + t.slice(l + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", l = "data-ashlar-repeater-add", c = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const s = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: g, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: g, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, o = Y(s), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function u(f) {
    this.dom = f, X(this, f, o), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const d = this;
    return this._onClick = function(h) {
      if (Dt(h)) return;
      const w = h.target.closest("[" + l + "]");
      if (w && d._ownsElement(w)) {
        if (w.disabled) return;
        h.preventDefault(), d.add(null, { focus: !0 });
        return;
      }
      const p = h.target.closest("[" + i + "]");
      if (p && d._ownsElement(p)) {
        if (p.disabled) return;
        h.preventDefault();
        const m = d._resolveItemFromDescendant(p);
        m && d.remove(m, { focusNeighbor: !0 });
      }
    }, f.addEventListener("click", this._onClick), this._onRequestAdd = function(h) {
      if (h.target !== d.dom) return;
      const w = h.detail || {};
      d.add(w.values !== void 0 ? w.values : null, {
        focus: !!w.focus
      });
    }, this._onRequestRemove = function(h) {
      if (h.target !== d.dom || !h.detail) return;
      const w = h.detail.item !== void 0 ? h.detail.item : h.detail.index;
      w != null && d.remove(w, { focusNeighbor: !!h.detail.focusNeighbor });
    }, f.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), f.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(h) {
      h.target === d.listEl && (d.reindex && d._reindexItems(), d._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(h) {
      if (h.target === d.dom) {
        d._handleFill(h.detail);
        return;
      }
      d._form && h.target === d._form && !d.dom.hasAttribute("data-ashlar-fillable") && d._handleFill(h.detail);
    }, f.addEventListener("ashlar-fill", this._onFill), this._form = f.closest("form"), this._form && this._form !== f && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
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
  }), u.prototype._ownsElement = function(f) {
    return !!f && f.closest("[" + t + "]") === this.dom;
  }, u.prototype._getBounds = function() {
    return Vi(this._minRaw, this._maxRaw);
  }, u.prototype._resolveList = function() {
    const f = this.dom.querySelectorAll("[" + n + "]");
    for (let d = 0; d < f.length; d++)
      if (this._ownsElement(f[d])) return f[d];
    return this.dom;
  }, u.prototype._getItems = function() {
    const f = this.listEl.children, d = [], h = this.listEl === this.dom;
    for (let w = 0; w < f.length; w++) {
      const p = f[w];
      p.tagName !== "TEMPLATE" && (h && !p.hasAttribute(a) || d.push(p));
    }
    return d;
  }, u.prototype._resolveItemFromDescendant = function(f) {
    let d = f;
    for (; d && d.parentElement !== this.listEl; )
      d = d.parentElement;
    return !d || d.parentElement !== this.listEl || d.tagName === "TEMPLATE" || this.listEl === this.dom && !d.hasAttribute(a) ? null : d;
  }, u.prototype._detectInitialNextIndex = function() {
    const f = this._getItems(), d = [];
    for (let h = 0; h < f.length; h++) {
      const w = f[h];
      w.hasAttribute(a) || w.setAttribute(a, "");
      const p = w.querySelectorAll("[name]");
      for (let m = 0; m < p.length; m++) {
        const A = p[m].getAttribute("name");
        A && d.push(A);
      }
      this._itemIndices.set(w, h);
    }
    return Gi(d, f.length);
  }, u.prototype._cloneRow = function() {
    const f = this.templateName;
    if (f) {
      const h = this.dom.querySelectorAll('template[data-ashlar-template="' + f + '"]');
      for (let w = 0; w < h.length; w++)
        if (this._ownsElement(h[w]))
          return h[w].content.cloneNode(!0);
      return rt(this.dom, f, "ashlar-repeater");
    }
    const d = this.dom.querySelectorAll("template");
    for (let h = 0; h < d.length; h++)
      if (this._ownsElement(d[h]))
        return d[h].content.cloneNode(!0);
    return xe() && j("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, u.prototype._applyTokens = function(f, d) {
    const h = Array.from(f.querySelectorAll("*"));
    h.unshift(f);
    for (let w = 0; w < h.length; w++) {
      const p = h[w], m = p.attributes;
      let A = null;
      for (let S = 0; S < m.length; S++) {
        const C = m[S];
        er(C.value) && (A || (A = /* @__PURE__ */ new Map()), A.set(C.name, C.value), p.setAttribute(C.name, pe(C.value, d)));
      }
      A && this._attrTemplates.set(p, A), p.id && (!A || !A.has("id")) && document.getElementById(p.id) && p.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
      for (; w.nextNode(); ) {
        const p = w.currentNode;
        er(p.textContent) && (this._textTemplates.set(p, p.textContent), p.textContent = pe(p.textContent, d));
      }
    }
    this._itemIndices.set(f, d);
  }, u.prototype._populateRow = function(f, d) {
    if (d == null) return;
    const h = f.querySelectorAll("input, textarea, select");
    if (typeof d != "object") {
      for (let w = 0; w < h.length; w++) {
        const p = h[w];
        if (!(p.type === "hidden" || p.type === "button" || p.type === "submit" || p.type === "file")) {
          p.type === "checkbox" ? p.checked = be(d) : p.value = String(d);
          break;
        }
      }
      return;
    }
    for (let w = 0; w < h.length; w++) {
      const p = h[w];
      if (p.type === "button" || p.type === "submit" || p.type === "file") continue;
      const m = p.getAttribute("data-ashlar-fill-as");
      let A = null;
      if (m && m in d)
        A = m;
      else if (p.name && p.name in d)
        A = p.name;
      else if (p.name) {
        const C = Qi(p.name);
        C && C in d && (A = C);
      }
      if (A === null) continue;
      const S = d[A];
      if (p.type === "checkbox")
        Array.isArray(S) ? p.checked = S.indexOf(p.value) !== -1 : p.checked = be(S);
      else if (p.type === "radio")
        p.checked = p.value === String(S);
      else if (p.type === "select-multiple" && Array.isArray(S))
        for (let C = 0; C < p.options.length; C++)
          p.options[C].selected = S.indexOf(p.options[C].value) !== -1;
      else
        p.value = S == null ? "" : String(S), p.tagName === "SELECT" && S != null && p.setAttribute("data-ashlar-value", String(S));
    }
    it(f, d);
  }, u.prototype._reindexItems = function() {
    const f = this._getItems();
    for (let d = 0; d < f.length; d++) {
      const h = f[d], w = this._itemIndices.has(h) ? this._itemIndices.get(h) : d, p = Array.from(h.querySelectorAll("*"));
      p.unshift(h);
      for (let m = 0; m < p.length; m++) {
        const A = p[m], S = this._attrTemplates.get(A);
        if (S)
          S.forEach(function(C, I) {
            A.setAttribute(I, pe(C, d));
          });
        else if (w !== d) {
          const C = A.getAttribute("name");
          C && C.indexOf("[" + w + "]") !== -1 && A.setAttribute("name", Xi(C, w, d));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const m = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (; m.nextNode(); ) {
          const A = m.currentNode, S = this._textTemplates.get(A);
          S !== void 0 && (A.textContent = pe(S, d));
        }
      }
      this._itemIndices.set(h, d);
    }
    this._nextIndex = f.length, q(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: f.length
    });
  }, u.prototype._getAddTriggers = function() {
    const f = [], d = this.dom.querySelectorAll("[" + l + "]");
    for (let h = 0; h < d.length; h++)
      this._ownsElement(d[h]) && f.push(d[h]);
    if (this.dom.id) {
      const h = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, w = document.querySelectorAll("[" + c + '="' + h + '"]');
      for (let p = 0; p < w.length; p++)
        f.push(w[p]);
    }
    return f;
  }, u.prototype._snapshotTrigger = function(f) {
    this._triggerSnapshots.has(f) || this._triggerSnapshots.set(f, {
      disabled: f.disabled,
      ariaDisabled: f.getAttribute("aria-disabled")
    });
  }, u.prototype._restoreTrigger = function(f) {
    const d = this._triggerSnapshots.get(f);
    d && (f.disabled = d.disabled, d.ariaDisabled !== null ? f.setAttribute("aria-disabled", d.ariaDisabled) : f.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(f));
  }, u.prototype._syncControls = function() {
    const f = this._getBounds(), d = this._getItems(), h = d.length, w = nr(h, f.max), p = rr(h, f.min), m = this._getAddTriggers();
    for (let A = 0; A < m.length; A++) {
      const S = m[A];
      this._snapshotTrigger(S), S.disabled = !w, w ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let A = 0; A < d.length; A++) {
      const S = d[A].querySelectorAll("[" + i + "]");
      for (let C = 0; C < S.length; C++) {
        const I = S[C];
        this._ownsElement(I) && (this._snapshotTrigger(I), I.disabled = !p, p ? I.removeAttribute("aria-disabled") : I.setAttribute("aria-disabled", "true"));
      }
    }
  }, u.prototype._ensureMin = function() {
    const f = this._getBounds();
    let d = f.min;
    for (; this._getItems().length < f.min && d-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, u.prototype._handleFill = function(f) {
    if (f == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const d = this.templateName;
    if (!d || !(d in f)) return;
    const h = $i(f[d]);
    if (h === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const w = this._getBounds(), p = Math.min(h.length, w.max);
    for (let m = 0; m < p; m++)
      this.add(h[m], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, u.prototype._focusFirstControl = function(f) {
    if (!f) return;
    const d = f.querySelector(r);
    d && typeof d.focus == "function" && d.focus();
  }, u.prototype._focusAfterRemove = function(f) {
    const d = this._getItems();
    if (d.length > 0) {
      const w = d[Math.min(f, d.length - 1)], p = w.querySelector(r) || w.querySelector("[" + i + "]:not(:disabled)");
      if (p && typeof p.focus == "function") {
        p.focus();
        return;
      }
    }
    const h = this._getAddTriggers();
    for (let w = 0; w < h.length; w++)
      if (!h[w].disabled && typeof h[w].focus == "function") {
        h[w].focus();
        return;
      }
  }, u.prototype.add = function(f, d) {
    if (this._destroyed) return null;
    const h = d || {}, w = this._getBounds(), p = this._getItems().length;
    if (!nr(p, w.max))
      return q(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: w.max,
        count: p
      }), null;
    const m = this.reindex ? p : this._nextIndex;
    if (!h._silent && G(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: m,
      count: p
    }).defaultPrevented)
      return null;
    const A = this._cloneRow();
    if (!A) return null;
    const S = A.firstElementChild;
    return S ? (S.hasAttribute(a) || S.setAttribute(a, ""), this._applyTokens(S, m), this._populateRow(S, f), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, m + 1), this._syncControls(), h.focus && this._focusFirstControl(S), h._silent || q(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: S,
      index: m,
      count: this._getItems().length
    }), S) : null;
  }, u.prototype.remove = function(f, d) {
    if (this._destroyed) return !1;
    const h = d || {}, w = this._getBounds(), p = this._getItems();
    let m = null, A = -1;
    if (typeof f == "number" ? (A = f, m = p[A] || null) : (m = f, A = p.indexOf(m)), !m || A === -1) return !1;
    if (!h.force && !rr(p.length, w.min))
      return q(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: w.min,
        count: p.length
      }), !1;
    const S = this._itemIndices.has(m) ? this._itemIndices.get(m) : A;
    if (!h._silent && G(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: m,
      index: S,
      count: p.length
    }).defaultPrevented)
      return !1;
    const C = !!(document.activeElement && m.contains(document.activeElement));
    return m.parentNode && m.parentNode.removeChild(m), this.reindex && !h._skipReindex && this._reindexItems(), this._syncControls(), h.focusNeighbor && C && this._focusAfterRemove(A), h._silent || q(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: m,
      index: S,
      count: this._getItems().length
    }), !0;
  }, u.prototype.clear = function(f) {
    if (this._destroyed) return;
    const d = f || {}, h = this._getItems();
    for (let w = h.length - 1; w >= 0 && this.remove(h[w], {
      force: !!d.force,
      _silent: !!d._silent,
      _skipReindex: !0
    }); w--)
      ;
    this.reindex && !d._silent && this._reindexItems(), this._syncControls();
  }, u.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const f of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(f);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function g(f) {
    const d = f[e];
    d && (d._ensureMin(), d._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(f) {
    if (Dt(f)) return;
    const d = f.target.closest("[" + c + "]");
    if (!d || d.disabled) return;
    const h = d.getAttribute(c);
    if (!h) return;
    const w = document.getElementById(h);
    w && (f.preventDefault(), q(w, "ashlar-repeater:request-add", { focus: !0 }));
  }), z(t, e, u, "ashlar-repeater", {
    attributes: s
  });
})();
function Yi(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Ji(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Zi(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function ar(t, e = {}) {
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
function Ge(t, e = {}, n = "") {
  if (!t) return "";
  if (e && e[t])
    return e[t];
  if (typeof Intl < "u" && typeof Intl.DisplayNames == "function")
    try {
      const l = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (l) return l;
    } catch {
    }
  return t;
}
function ts(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), l = (n || "").toLowerCase().trim(), c = [];
  for (const [i, s] of Object.entries(t)) {
    const o = i.toLowerCase().trim();
    !a.has(i) && !a.has(o) && (!l || o !== l) && c.push([i, s]);
  }
  return c;
}
function es(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let l = t;
    for (let s = 0; s < a.length; s++) {
      if (l == null || typeof l != "object") {
        l = void 0;
        break;
      }
      l = l[a[s]];
    }
    if (l && typeof l == "object" && l[e] !== void 0 && l[e] !== null)
      return String(l[e]);
    const c = `${n}[${e}]`;
    if (t[c] !== void 0 && t[c] !== null)
      return String(t[c]);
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
    "data-ashlar-translations-default": { prop: "defaultLang", read: Q, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ashlar-translations-placeholder": { prop: "placeholderLabel", read: Q, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ashlar-translations-remove-label": { prop: "removeLabel", read: Q, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: An, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = Y(n);
  function l(c) {
    this.dom = c, X(this, c, a), this.dict = wn(c, "data-ashlar-translations-dict"), this.locale = Z(c), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = c.querySelector("[data-ashlar-translations-active]"), this.menuEl = c.querySelector("[data-ashlar-translations-menu]") || c.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = ar(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(s) {
      if (Dt(s)) return;
      const o = s.target.closest("button[data-ashlar-translations-lang]");
      if (!o || !i.menuEl.contains(o)) return;
      s.preventDefault(), s.stopPropagation();
      const r = o.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(s) {
      if (Dt(s)) return;
      const o = s.target.closest("button");
      if (!o || !i.badgesEl.contains(o)) return;
      const r = o.closest("[data-ashlar-translations-lang]"), u = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      u && (s.preventDefault(), s.stopPropagation(), i.removeLanguage(u));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(s) {
      s.detail && s.detail.lang && i.addLanguage(s.detail.lang, s.detail.values);
    }, this._onRequestRemove = function(s) {
      s.detail && s.detail.lang && i.removeLanguage(s.detail.lang);
    }, c.addEventListener("ashlar-translations:request-add", this._onRequestAdd), c.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(s) {
      if (s.target !== i.dom || (i._clearLanguages(), !s.detail)) return;
      const o = ar(s.detail.trans);
      for (const r of Object.keys(o))
        i.addLanguage(r, o[r]);
    }, c.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  l.prototype._applyDefaultLangToWrapper = function(c) {
    if (!this.defaultLang || !c) return;
    const i = c.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const s of i)
      s.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(s);
  }, l.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const c = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of c)
      this._applyDefaultLangToWrapper(i);
  }, l.prototype._cloneForWrapper = function(c, i, s) {
    if (!c || !i || c.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const o = c.getAttribute("data-ashlar-translatable"), r = c.getAttribute("data-ashlar-translations-prefix") || "", u = c.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || c.querySelector("input, textarea, select");
    if (!u) return;
    const g = Ge(i, this.locales, this.locale), f = this.dict && this.dict.placeholder || this.placeholderLabel, d = Ji(f, g), h = u.cloneNode(u.tagName === "SELECT");
    h.name = Yi(o, i, r), h.value = s ? es(s, o, r) : "", h.removeAttribute("id"), "placeholder" in h && (h.placeholder = d), h.setAttribute("aria-label", d), h.setAttribute("data-ashlar-translatable-lang", i);
    const w = c.querySelectorAll("[data-ashlar-translatable-lang]"), p = w.length > 0 ? w[w.length - 1] : u;
    p.parentNode.insertBefore(h, p.nextSibling), this._clonedFields.add(h);
  }, l.prototype._syncWrapper = function(c) {
    if (c) {
      this._applyDefaultLangToWrapper(c);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(c, i, null);
    }
  }, l.prototype._onSubtreeChange = function(c) {
    if (!(!c || !c.addedNodes || !c.addedNodes.length))
      for (let i = 0; i < c.addedNodes.length; i++) {
        const s = c.addedNodes[i];
        if (s.nodeType === 1 && (s.matches && s.matches("[data-ashlar-translatable]") && this._syncWrapper(s), s.querySelectorAll)) {
          const o = s.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < o.length; r++)
            this._syncWrapper(o[r]);
        }
      }
  }, l.prototype._detectExisting = function() {
    const c = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of c) {
      const s = i.getAttribute("data-ashlar-translatable-lang");
      s && s !== this.defaultLang && this.activeLanguages.add(s);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, l.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const c = ts(this.locales, this.activeLanguages, this.defaultLang);
    for (let s = 0; s < c.length; s++) {
      const [o, r] = c[s], u = rt(this.dom, "ashlar-translations-menu-item") || ye("ashlar-translations-menu-item", "ashlar-translations");
      if (!u) return;
      const g = u.querySelector("[data-ashlar-translations-lang]");
      g && (g.setAttribute("data-ashlar-translations-lang", o), g.textContent = r, this.menuEl.appendChild(u));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = c.length === 0);
  }, l.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const c = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(s) {
      const o = rt(c.dom, "ashlar-translations-badge") || ye("ashlar-translations-badge", "ashlar-translations");
      if (!o) return;
      const r = o.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", s);
      const u = Ge(s, c.locales, c.locale), g = r.querySelector("span");
      g && (g.textContent = u);
      const f = r.querySelector("button");
      f && f.setAttribute("aria-label", Zi(i, u)), c.badgesEl.appendChild(o);
    });
  }, l.prototype._removeLanguageFields = function(c) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + c + '"]');
    for (const s of i)
      this._clonedFields.delete(s), s.parentNode.removeChild(s);
    this.activeLanguages.delete(c);
  }, l.prototype._clearLanguages = function() {
    for (const c of Array.from(this.activeLanguages))
      this._removeLanguageFields(c);
    this._updateDropdown(), this._updateBadges();
  }, l.prototype.addLanguage = function(c, i) {
    if (!c || c === this.defaultLang || this.activeLanguages.has(c)) return;
    const s = Ge(c, this.locales, this.locale);
    if (G(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: c,
      langName: s
    }).defaultPrevented) return;
    this.activeLanguages.add(c), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const u of r)
      this._cloneForWrapper(u, c, i);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: c,
      langName: s
    });
  }, l.prototype.sync = function() {
    const c = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of c)
      this._syncWrapper(i);
  }, l.prototype.removeLanguage = function(c) {
    !c || c === this.defaultLang || !this.activeLanguages.has(c) || G(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: c
    }).defaultPrevented || (this._removeLanguageFields(c), this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: c
    }));
  }, l.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, l.prototype.hasLanguage = function(c) {
    return this.activeLanguages.has(c);
  }, l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const c = this.dom.querySelector("[data-ashlar-translations-add]");
    c && this._triggerHiddenSnapshots.has(c) && (c.hidden = this._triggerHiddenSnapshots.get(c), this._triggerHiddenSnapshots.delete(c)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, z(t, e, l, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(c, i) {
      c[e] && c[e]._onSubtreeChange(i);
    }
  });
})();
const ns = "ashlar-autosave:", rs = 1e3;
function as(t, e) {
  return e ? ns + (t || "") + ":" + e : null;
}
function is(t, e = rs) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", l = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function i(o) {
    const r = o.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function s(o) {
    const u = o.getAttribute(t) || o.id, g = as(window.location.pathname, u);
    if (!g) {
      j("ashlar-autosave: form needs an id or data-ashlar-autosave value", o);
      return;
    }
    this.dom = o, this.key = g;
    let f = null;
    function d() {
      const m = mn(o, { exclude: l });
      try {
        localStorage.setItem(g, JSON.stringify(m));
      } catch {
        return;
      }
      q(o, "ashlar-autosave:saved", { target: o, data: m });
    }
    function h() {
      let m;
      try {
        m = localStorage.getItem(g);
      } catch {
        return;
      }
      if (!m) return;
      let A;
      try {
        A = JSON.parse(m);
      } catch {
        return;
      }
      if (G(o, "ashlar-autosave:before-restore", { target: o, data: A }).defaultPrevented) return;
      const C = gn(o, A);
      for (let I = 0; I < C.length; I++)
        C[I].dispatchEvent(new Event("input", { bubbles: !0 })), C[I].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(o, "ashlar-autosave:restored", { target: o, data: A });
    }
    function w() {
      try {
        localStorage.removeItem(g);
      } catch {
        return;
      }
      q(o, "ashlar-autosave:cleared", { target: o });
    }
    this._onFocusout = function(m) {
      const A = m.target;
      i(A) && A.name && !A.matches(l) && d();
    }, this._onChange = function(m) {
      const A = m.target;
      i(A) && A.name && !A.matches(l) && d();
    }, this._onSubmit = function() {
      w();
    }, this._onReset = function() {
      w();
    }, this._onClearClick = function(m) {
      m.target.closest("[" + n + "]") && w();
    }, o.addEventListener("focusout", this._onFocusout), o.addEventListener("change", this._onChange), o.addEventListener("submit", this._onSubmit), o.addEventListener("reset", this._onReset), o.addEventListener("click", this._onClearClick);
    const p = is(o.getAttribute(a));
    return p > 0 && (this._onInput = function(m) {
      const A = m.target;
      !i(A) || !A.name || A.matches(l) || (f !== null && clearTimeout(f), f = setTimeout(d, p));
    }, o.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return f;
    }, h(), this;
  }
  s.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const o = this._getInputTimer();
        o !== null && clearTimeout(o);
      }
      delete this.dom[e];
    }
  }, z(t, e, s, "ashlar-autosave", {
    attributes: c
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
  }, l = {
    SCRIPT: !0,
    STYLE: !0,
    TEMPLATE: !0,
    NOSCRIPT: !0,
    IFRAME: !0,
    FRAME: !0,
    FRAMESET: !0,
    OBJECT: !0,
    EMBED: !0,
    TITLE: !0,
    TEXTAREA: !0,
    SELECT: !0,
    XMP: !0,
    NOEMBED: !0,
    NOFRAMES: !0
  }, c = /^(?:https?:|mailto:|\/|#)/i;
  function i(b) {
    return c.test(String(b ?? "").replace(/[\u0000-\u0020\u007f]/g, ""));
  }
  const s = {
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
  }, r = {
    "ordered-list": "insertOrderedList",
    "unordered-list": "insertUnorderedList"
  };
  let u = 0;
  function g(b) {
    return !!(s[b] || o[b] || r[b] || b === "link");
  }
  function f(b) {
    this.dom = b;
    const _ = this;
    if (this._textarea = b.querySelector("textarea"), !this._textarea)
      return j("[ashlar-editor] No <textarea> found inside", b), this;
    const E = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), E && this._surface.setAttribute("data-ashlar-placeholder", E);
    const v = this._textarea.id;
    if (v) {
      const k = b.querySelector('label[for="' + v + '"]');
      k && (k.id || (k.id = v + "-label"), this._surface.setAttribute("aria-labelledby", k.id));
    }
    this._surface.id = v ? v + "-surface" : "ashlar-editor-surface-" + ++u;
    const y = this._textarea.value.trim();
    y && this._setSurfaceHTML(y) && this._syncToTextarea();
    const T = b.querySelector('[role="toolbar"]');
    if (T && T.nextSibling ? b.insertBefore(this._surface, T.nextSibling) : b.appendChild(this._surface), T) {
      T.setAttribute("aria-controls", this._surface.id);
      const k = T.querySelectorAll("[data-ashlar-editor-action]");
      for (let x = 0; x < k.length; x++) {
        const D = k[x].getAttribute("data-ashlar-editor-action");
        g(D) && k[x].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      _._syncToTextarea(), q(_.dom, "ashlar-editor:changed", {
        html: _._textarea.value,
        target: _.dom
      });
    }, this._onMousedownToolbar = function(k) {
      k.target.closest("[data-ashlar-editor-action]") && k.preventDefault();
    }, this._onClickToolbar = function(k) {
      const x = k.target.closest("[data-ashlar-editor-action]");
      if (!x) return;
      const D = x.getAttribute("data-ashlar-editor-action");
      _._execAction(D);
    }, this._onPaste = function(k) {
      k.preventDefault();
      const x = w(k.clipboardData);
      x && _._execEditCommand("insertHTML", x);
    }, this._onDragOver = function(k) {
      const x = k.dataTransfer;
      !x || !x.types.includes("text/html") && !x.types.includes("text/plain") || (k.preventDefault(), x.dropEffect = "copy");
    }, this._onDrop = function(k) {
      p(_, k);
    }, this._onKeydown = function(k) {
      C(_, k);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      _._rafSelection || (_._rafSelection = requestAnimationFrame(function() {
        _._rafSelection = null, document.contains(_._surface) && _._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      _._listeningSelection || (_._listeningSelection = !0, document.addEventListener("selectionchange", _._onSelectionChange));
    }, this._detachSelection = function() {
      _._listeningSelection && (_._listeningSelection = !1, document.removeEventListener("selectionchange", _._onSelectionChange)), _._rafSelection && (cancelAnimationFrame(_._rafSelection), _._rafSelection = null);
    }, this._onFocus = function() {
      _._attachSelection(), _._updateActiveStates(), q(_.dom, "ashlar-editor:focus", { target: _.dom });
    }, this._onBlur = function() {
      _._detachSelection(), _._syncToTextarea(), q(_.dom, "ashlar-editor:blur", { target: _.dom });
    }, this._onTextareaInput = function() {
      const k = _._surface.innerHTML;
      _._setSurfaceHTML(_._textarea.value) && _._syncToTextarea(), _._surface.innerHTML !== k && q(_.dom, "ashlar-editor:changed", {
        html: _._surface.innerHTML,
        target: _.dom
      });
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("dragover", this._onDragOver), this._surface.addEventListener("drop", this._onDrop), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), T && (T.addEventListener("mousedown", this._onMousedownToolbar), T.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(k) {
      const x = k.detail && k.detail.html;
      x !== void 0 && (_._setSurfaceHTML(x), _._syncToTextarea(), q(_.dom, "ashlar-editor:changed", {
        html: _._textarea.value,
        target: _.dom
      }));
    }, b.addEventListener("ashlar-editor:set-content", this._onSetContent);
    const L = this._textarea.form;
    return L && (this._onFormReset = function() {
      setTimeout(function() {
        _._setSurfaceHTML(_._textarea.value) && _._syncToTextarea(), q(b, "ashlar-editor:changed", {
          html: _._surface.innerHTML,
          target: b
        });
      }, 0);
    }, L.addEventListener("reset", this._onFormReset)), this;
  }
  f.prototype._setSurfaceHTML = function(b) {
    const _ = [], E = { mutated: !1 }, v = A(b == null ? "" : String(b), _, E);
    return this._surface.innerHTML !== v && (this._surface.innerHTML = v), _.length && yt(this.dom) && j("[ashlar-editor] Sanitizer removed: " + _.join(", "), this.dom), _.length > 0 || E.mutated;
  }, f.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, f.prototype._execEditCommand = function(b, _ = null) {
    const E = this._surface, v = E.innerHTML;
    let y = !1;
    const T = () => {
      y = !0;
    };
    E.addEventListener("input", T, !0);
    try {
      document.execCommand(b, !1, _);
    } finally {
      E.removeEventListener("input", T, !0);
    }
    !y && E.innerHTML !== v && this._onInput();
  }, f.prototype._execAction = function(b) {
    if (!(!b || G(this.dom, "ashlar-editor:before-change", {
      action: b,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), s[b])
        this._execEditCommand(s[b]);
      else if (o[b]) {
        const E = o[b], v = d(this._surface);
        v && v.toLowerCase() === E ? this._execEditCommand("formatBlock", "<p>") : this._execEditCommand("formatBlock", "<" + E + ">");
      } else r[b] ? this._execEditCommand(r[b]) : b === "link" ? I(this) : b === "unlink" ? this._execEditCommand("unlink") : b === "clear" && (this._execEditCommand("removeFormat"), this._execEditCommand("formatBlock", "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, f.prototype._updateActiveStates = function() {
    const b = this.dom.querySelector('[role="toolbar"]');
    if (!b) return;
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return;
    const E = _.anchorNode;
    if (!E || !this._surface.contains(E)) return;
    const v = b.querySelectorAll("[data-ashlar-editor-action]");
    for (let y = 0; y < v.length; y++) {
      const T = v[y], L = T.getAttribute("data-ashlar-editor-action");
      let k = !1;
      if (s[L])
        try {
          k = document.queryCommandState(s[L]);
        } catch {
        }
      else if (o[L]) {
        const x = d(this._surface);
        k = x && x.toLowerCase() === o[L];
      } else if (r[L])
        try {
          k = document.queryCommandState(r[L]);
        } catch {
        }
      else L === "link" && (k = !!h(_.anchorNode, "A", this._surface));
      if (g(L)) {
        const x = String(k);
        T.getAttribute("aria-pressed") !== x && T.setAttribute("aria-pressed", x);
      }
      k ? T.classList.contains("ashlar-editor-active") || T.classList.add("ashlar-editor-active") : T.classList.contains("ashlar-editor-active") && T.classList.remove("ashlar-editor-active");
    }
  }, f.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, f.prototype.setHTML = function(b) {
    this._surface && (this._setSurfaceHTML(b), this._syncToTextarea(), q(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, f.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("dragover", this._onDragOver), this._surface.removeEventListener("drop", this._onDrop), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const b = this.dom.querySelector('[role="toolbar"]');
    b && (b.removeEventListener("mousedown", this._onMousedownToolbar), b.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent);
    const _ = this._textarea ? this._textarea.form : null;
    if (_ && this._onFormReset && _.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const E = this.dom.querySelector(".ashlar-editor__link-popover");
      E && E.remove();
    }
    delete this.dom[e];
  };
  function d(b) {
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return null;
    let E = _.anchorNode;
    if (!E) return null;
    for (; E && E !== b; ) {
      if (E.nodeType === 1) {
        const v = E.tagName;
        if (v === "H2" || v === "H3" || v === "H4" || v === "BLOCKQUOTE" || v === "PRE" || v === "P")
          return v;
      }
      E = E.parentNode;
    }
    return null;
  }
  function h(b, _, E) {
    for (; b && b !== E; ) {
      if (b.nodeType === 1 && b.tagName === _)
        return b;
      b = b.parentNode;
    }
    return null;
  }
  function w(b) {
    if (!b) return "";
    const _ = b.getData("text/html");
    if (_) return A(_);
    const E = b.getData("text/plain");
    if (!E) return "";
    const v = E.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    return A("<p>" + v + "</p>");
  }
  function p(b, _) {
    var k, x;
    if (_.defaultPrevented) return;
    _.preventDefault();
    const E = w(_.dataTransfer);
    if (!E) return;
    const v = b._surface, y = (k = document.caretPositionFromPoint) == null ? void 0 : k.call(document, _.clientX, _.clientY);
    let T = document.createRange();
    y ? T.setStart(y.offsetNode, y.offset) : T = ((x = document.caretRangeFromPoint) == null ? void 0 : x.call(document, _.clientX, _.clientY)) || T, v.contains(T.startContainer) || (T.selectNodeContents(v), T.collapse(!1)), v.focus({ preventScroll: !0 });
    const L = document.getSelection();
    L.removeAllRanges(), L.addRange(T), b._execEditCommand("insertHTML", E);
  }
  function m(b, _) {
    b && b.indexOf(_) === -1 && b.push(_);
  }
  function A(b, _, E) {
    const v = document.createElement("template");
    return v.innerHTML = b, S(v.content, _, E), v.innerHTML;
  }
  function S(b, _, E) {
    const v = Array.from(b.childNodes);
    for (let y = 0; y < v.length; y++) {
      const T = v[y];
      if (T.nodeType === 3) continue;
      if (T.nodeType !== 1) {
        E && (E.mutated = !0), b.removeChild(T);
        continue;
      }
      const L = T.tagName, k = L.toLowerCase();
      if (T.namespaceURI !== "http://www.w3.org/1999/xhtml" || l[L]) {
        m(_, k), E && (E.mutated = !0), b.removeChild(T);
        continue;
      }
      if (a[L]) {
        const x = Array.from(T.attributes);
        for (let D = 0; D < x.length; D++) {
          const O = x[D].name;
          if (L === "A" && O === "href") {
            const F = T.getAttribute("href") || "";
            if (!i(F))
              m(_, "a[href]"), E && (E.mutated = !0), T.removeAttribute("href");
            else {
              const P = F.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
              P !== F && (T.setAttribute("href", P), E && (E.mutated = !0));
            }
          } else {
            if (L === "A" && O === "rel" && T.getAttribute("rel") === "noopener noreferrer")
              continue;
            m(_, k + "[" + O + "]"), E && (E.mutated = !0), T.removeAttribute(O);
          }
        }
        L === "A" && T.getAttribute("rel") !== "noopener noreferrer" && (T.setAttribute("rel", "noopener noreferrer"), E && (E.mutated = !0)), S(T, _, E);
      } else {
        for (S(T, _, E), m(_, k), E && (E.mutated = !0); T.firstChild; )
          b.insertBefore(T.firstChild, T);
        b.removeChild(T);
      }
    }
  }
  function C(b, _) {
    if (!(_.ctrlKey || _.metaKey)) return;
    let E = null;
    switch (_.key.toLowerCase()) {
      case "b":
        E = "bold";
        break;
      case "i":
        E = "italic";
        break;
      case "u":
        E = "underline";
        break;
      case "k":
        E = "link";
        break;
    }
    E && (_.preventDefault(), b._execAction(E));
  }
  function I(b) {
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return;
    const E = h(_.anchorNode, "A", b._surface), v = _.getRangeAt(0).cloneRange();
    b._closeLinkPopover && b._closeLinkPopover();
    const y = rt(b.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!y) return;
    const T = y.firstElementChild;
    if (!T) return;
    const L = T.querySelector('input[type="url"]'), k = T.querySelector('[data-ashlar-editor-action="confirm-link"]'), x = T.querySelector('[data-ashlar-editor-action="cancel-link"]');
    E && (L.value = E.getAttribute("href") || "");
    const D = b.dom.querySelector('[role="toolbar"]');
    D ? D.after(T) : b.dom.insertBefore(T, b._surface), L.focus();
    function O() {
      const V = window.getSelection();
      V.removeAllRanges(), V.addRange(v);
    }
    function F() {
      document.removeEventListener("mousedown", K), b._closeLinkPopover = null, T.remove();
    }
    function P() {
      const V = L.value.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
      if (F(), O(), b._surface.focus(), !(V && !i(V)))
        if (V)
          if (E)
            E.setAttribute("href", V), E.setAttribute("rel", "noopener noreferrer"), b._syncToTextarea(), q(b.dom, "ashlar-editor:changed", {
              html: b._textarea.value,
              target: b.dom
            });
          else {
            b._execEditCommand("createLink", V);
            const J = window.getSelection();
            if (J && J.anchorNode) {
              const tt = h(J.anchorNode, "A", b._surface);
              tt && (tt.setAttribute("rel", "noopener noreferrer"), b._syncToTextarea());
            }
          }
        else E && b._execEditCommand("unlink");
    }
    function H() {
      F(), O(), b._surface.focus();
    }
    function U() {
      F();
    }
    function K(V) {
      const J = b.dom.contains(V.target) && V.target.closest('[data-ashlar-editor-action="link"]');
      !T.contains(V.target) && !J && U();
    }
    b._closeLinkPopover = F, k.addEventListener("click", P), x.addEventListener("click", H), L.addEventListener("keydown", function(V) {
      V.key === "Enter" ? (V.preventDefault(), P()) : V.key === "Escape" && (V.preventDefault(), H());
    }), document.addEventListener("mousedown", K);
  }
  z(t, e, f, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(a) {
    const l = {}, c = a.dataset;
    for (const i in c) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const s = i.slice(10);
      s && (l[s.charAt(0).toLowerCase() + s.slice(1)] = c[i]);
    }
    return l;
  }
  function n(a, l) {
    const c = window.CSS && CSS.escape ? CSS.escape(l) : l, i = document.querySelectorAll('[data-ashlar-fill-id="' + c + '"]');
    if (i.length === 0) return null;
    for (let s = 0; s < i.length; s++) {
      const o = i[s].getAttribute("data-ashlar-fill-form");
      if (o) {
        const r = document.getElementById(o);
        if (r && a.contains(r)) return i[s];
      }
    }
    return i[0];
  }
  document.addEventListener("click", function(a) {
    if (a.ctrlKey || a.metaKey || a.button === 1) return;
    const l = a.target.closest("[data-ashlar-fill-form]");
    if (!l) return;
    const c = l.getAttribute("data-ashlar-fill-form"), i = document.getElementById(c);
    if (!i) return;
    const s = e(l), o = Object.keys(s).length > 0;
    window.Ashlar.ashlarFill(i, o ? s : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const l = a.detail;
    if (!l) return;
    const c = a.target, i = l.id;
    if (i == null) {
      window.Ashlar.ashlarFill(c, null);
      return;
    }
    const s = n(c, i);
    if (!s) return;
    const o = e(s);
    window.Ashlar.ashlarFill(c, o);
  });
})();
function ss(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: Q, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = Y(n), l = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function c(i) {
    if (i.tagName !== "INPUT")
      return j("[ashlar-slug] Can only be applied to <input>, got:", i.tagName), this;
    const s = i.form;
    if (!s)
      return j("[ashlar-slug] Slug input is not inside a <form>:", i), this;
    X(this, i, a);
    const o = s.elements[this.sourceName];
    if (!o)
      return j('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', i), this;
    if (typeof o.addEventListener != "function")
      return j('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', i), this;
    this.dom = i, this.form = s, this.source = o, this._pristine = i.value === "", this._mirroring = !1;
    const r = this;
    return _n(i, l, {
      get: function() {
        return l.get.call(i);
      },
      set: function(u) {
        l.set.call(i, u), r._mirroring || (r._pristine = u === "" || u === null || u === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = r.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        r._pristine = r.dom.value === "";
      }, 0);
    }, o.addEventListener("input", this._onSource), i.addEventListener("input", this._onSlug), s.addEventListener("reset", this._onFormReset), this._pristine && o.value && o.value.trim() !== "" && this._mirror(), this;
  }
  c.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = ss(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", l), delete this.dom[e]);
  }, z(t, e, c, "ashlar-slug", {
    attributes: n
  });
})();
function os(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), l = Math.floor((a - n) / 1e3), c = Math.abs(l);
  return c < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : c < 60 ? { value: l, unit: "second", isOlderThanMonth: !1 } : c < 3600 ? { value: Math.round(l / 60), unit: "minute", isOlderThanMonth: !1 } : c < 86400 ? { value: Math.round(l / 3600), unit: "hour", isOlderThanMonth: !1 } : c < 604800 ? { value: Math.round(l / 86400), unit: "day", isOlderThanMonth: !1 } : c < 2592e3 ? { value: Math.round(l / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(l / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function me(t, e, n = /* @__PURE__ */ new Date()) {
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
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: _, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: _, description: "BCP 47 language tag override for time formatting" }
  }, a = {}, l = {};
  function c(y) {
    return y.getAttribute("data-ashlar-time-locale") || Z(y);
  }
  function i(y, T) {
    const L = (y || "") + "|" + JSON.stringify(T);
    return a[L] || (a[L] = new Intl.DateTimeFormat(y, T)), a[L];
  }
  function s(y) {
    const T = y || "";
    return l[T] || (l[T] = new Intl.RelativeTimeFormat(y, { numeric: "auto", style: "narrow" })), l[T];
  }
  const o = /* @__PURE__ */ new Set();
  let r = null;
  function u() {
    r || (r = setInterval(f, 6e4));
  }
  function g() {
    r && (clearInterval(r), r = null);
  }
  function f() {
    for (const y of o) {
      if (!document.body.contains(y.dom)) {
        o.delete(y);
        continue;
      }
      A(y);
    }
    o.size === 0 && g();
  }
  function d(y, T) {
    const L = xt(T), k = (T || "").toLowerCase().split("-")[0], x = i(T, me("full", y)), D = x.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (L && D !== k && L.monthsLong) {
      const O = L.monthsLong[y.getMonth()], F = y.getDate(), P = y.getFullYear(), H = String(y.getHours()).padStart(2, "0"), U = String(y.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${H}:${U}`;
    }
    return x.format(y);
  }
  function h(y, T) {
    const L = me("short", y), k = xt(T), x = (T || "").toLowerCase().split("-")[0], D = i(T, L), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && O !== x && k.monthsShort) {
      const F = k.monthsShort[y.getMonth()], P = y.getDate(), H = L.year ? " " + y.getFullYear() : "";
      return `${P} ${F}${H}`;
    }
    return D.format(y);
  }
  function w(y, T) {
    return i(T, me("date", y)).format(y);
  }
  function p(y, T) {
    return i(T, me("time", y)).format(y);
  }
  function m(y, T) {
    const L = os(y);
    return L.isOlderThanMonth ? h(y, T) : s(T).format(L.value, L.unit);
  }
  function A(y) {
    const T = y.dom.getAttribute("datetime");
    if (!T) return;
    const L = at(T);
    if (!L) return;
    const k = y.dom.getAttribute(t) || "short", x = c(y.dom);
    let D;
    switch (k) {
      case "relative":
        D = m(L, x);
        break;
      case "full":
        D = d(L, x);
        break;
      case "date":
        D = w(L, x);
        break;
      case "time":
        D = p(L, x);
        break;
      default:
        D = h(L, x);
        break;
    }
    y._formattedText = D, y.dom.textContent !== D && (y.dom.textContent = D), k !== "full" && (y.dom.title = d(L, x));
  }
  const S = /* @__PURE__ */ new Set();
  let C = !1;
  function I() {
    Gt(), !C && (C = !0, document.addEventListener("ashlar-core:locale-change", function() {
      S.forEach(function(y) {
        A(y);
      });
    }));
  }
  function b(y) {
    return this.dom = y, S.add(this), I(), A(this), y.getAttribute(t) === "relative" && (o.add(this), u()), this;
  }
  b.prototype.render = function() {
    A(this);
  }, b.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), o.delete(this), o.size === 0 && g(), delete this.dom[e];
  };
  function _(y) {
    const T = y[e];
    if (!T) return;
    y.getAttribute(t) === "relative" ? (o.add(T), u()) : (o.delete(T), o.size === 0 && g()), A(T);
  }
  function E(y) {
    y.nodeType === 1 && y.hasAttribute && y.hasAttribute(t) && y[e] && A(y[e]);
  }
  function v(y) {
    const T = y[e];
    T && y.textContent !== T._formattedText && A(T);
  }
  z(t, e, b, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: _,
    onSubtreeChange: v,
    onInit: E
  });
})();
function ls(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: a, direction: l } = e, c = l === "desc", i = t.map((o) => o ? o[a] : void 0), s = Oe(i);
  return [...t].sort((o, r) => {
    const u = o ? o[a] : void 0, g = r ? r[a] : void 0, f = Me(u, g, s, n);
    return c ? -f : f;
  });
}
function _a(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((a) => Array.isArray(e[a]) && e[a].length > 0);
  return n.length ? t.filter((a) => a ? n.every((l) => kn(a[l], e[l])) : !1) : t;
}
function cs(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = on(e);
  return a.length ? t.filter((l) => l ? a.every(
    (c) => n.some((i) => {
      const s = l[i];
      return s != null && jr(String(s), [c]);
    })
  ) : !1) : t;
}
function ds(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((c) => c && c[e] != null ? parseFloat(c[e]) : NaN).filter((c) => Number.isFinite(c)), l = a.reduce((c, i) => c + i, 0);
  return n === "sum" ? l : n === "avg" && a.length ? l / a.length : 0;
}
function us(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const l = t.length;
  let c = t;
  e.filters && (c = _a(c, e.filters)), e.search && (c = cs(c, e.search, n));
  const i = c.length;
  if (e.sort && (c = ls(c, e.sort, a)), e.offset || e.limit) {
    const s = e.offset || 0, o = e.limit || c.length;
    c = c.slice(s, s + o);
  }
  return { records: c, total: l, filtered: i };
}
function hs(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [l, c] of Object.entries(e))
      if (typeof c == "function")
        try {
          a[l] = c(n);
        } catch {
          a[l] = void 0;
        }
    return a;
  });
}
function fs(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const l of Object.keys(e || {})) {
    if (!t.includes(l)) return !0;
    const c = e[l] && e[l].indexes || [], i = n && n[l] || [];
    if (c.some((s) => !i.includes(s))) return !0;
  }
  return !1;
}
function ir(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function ps(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const a = /* @__PURE__ */ new Map();
    for (const l of n) {
      const c = l == null ? void 0 : l.id;
      if (typeof c != "string" && typeof c != "number") return null;
      a.set(c, l);
    }
    return Array.from(a.values()).sort((l, c) => typeof l.id != typeof c.id ? typeof l.id == "number" ? -1 : 1 : l.id < c.id ? -1 : l.id > c.id ? 1 : 0);
  } catch {
    return null;
  }
}
const Lt = "ashlar_data_store";
function ms({ name: t = Lt, getIdb: e, getRequiredStores: n, metaStore: a, onBlocked: l, warn: c }) {
  const i = typeof t == "string" && t.trim() ? t.trim() : Lt;
  let s = null, o = null;
  function r(g) {
    const f = () => {
      s === g && (s = null, o = null);
    };
    g.onversionchange = () => {
      g.close(), f();
    }, g.onclose = f, s = g, o = null;
  }
  function u() {
    if (s) return Promise.resolve(s);
    if (o) return o;
    const g = e();
    if (!g)
      return c("[ashlar-data-store] IndexedDB is not available in this environment"), Promise.resolve(null);
    let f;
    try {
      f = g.open(i);
    } catch {
      return c("[ashlar-data-store] IndexedDB open failed"), Promise.resolve(null);
    }
    const d = new Promise((h) => {
      const w = (A) => {
        o === d && (o = null), c(A), h(null);
      }, p = n(), m = Object.keys(p);
      f.onerror = () => w("[ashlar-data-store] IndexedDB open failed"), f.onsuccess = (A) => {
        const S = A.target.result;
        try {
          const C = Array.from(S.objectStoreNames), I = m.filter((L) => C.includes(L));
          let b = {};
          if (I.length > 0) {
            const L = S.transaction(I, "readonly");
            for (const k of I)
              b[k] = Array.from(L.objectStore(k).indexNames);
          }
          if (!fs(C, p, b, a))
            return r(S), h(S);
          const E = S.version;
          S.close();
          const v = g.open(i, E + 1);
          let y = !1, T = null;
          v.onblocked = () => {
            c("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), l(), T || (T = setTimeout(() => {
              y || (y = !0, w("[ashlar-data-store] Database upgrade timed out while blocked"));
            }, 5e3));
          }, v.onerror = () => {
            y || (T && clearTimeout(T), y = !0, w("[ashlar-data-store] Database upgrade failed"));
          }, v.onupgradeneeded = (L) => {
            const k = L.target.result, x = L.target.transaction;
            k.objectStoreNames.contains(a) || k.createObjectStore(a, { keyPath: "key" });
            for (const D of m)
              if (k.objectStoreNames.contains(D)) {
                const O = x.objectStore(D);
                for (const F of p[D].indexes)
                  O.indexNames.contains(F) || O.createIndex(F, F, { unique: !1 });
              } else {
                const O = k.createObjectStore(D, { keyPath: "id" });
                for (const F of p[D].indexes)
                  O.createIndex(F, F, { unique: !1 });
              }
          }, v.onsuccess = (L) => {
            if (y) {
              L.target.result && L.target.result.close();
              return;
            }
            T && clearTimeout(T), y = !0;
            const k = L.target.result;
            r(k), h(k);
          };
        } catch {
          try {
            S && S.close();
          } catch {
          }
          w("[ashlar-data-store] Database upgrade failed");
        }
      };
    });
    return o = d, d;
  }
  return { get: u };
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(R, M, N) {
    const W = R.getAttribute(M);
    if (W === "never" || W === "-1") return -1;
    const B = parseInt(W, 10);
    return isNaN(B) ? N : B;
  }
  const a = {
    "data-ashlar-data-store": { type: "marker", effect: Fe, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-db": { type: "string", fallback: Lt, effect: Fe, description: "IndexedDB database name (namespace). All data-store elements on a page must use the same value." },
    "data-ashlar-data-store-indexes": { type: "list", effect: Fe, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: vn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: kt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, l = Y(a), c = "_meta", i = "1.0", s = /* @__PURE__ */ Object.create(null);
  function o(R) {
    R && R.name === "QuotaExceededError" && q(document, "ashlar-data-store:quota-exceeded", { error: R });
  }
  function r() {
    const R = {};
    for (const M of document.querySelectorAll(`[${t}]`)) {
      const N = M.id;
      if (N) {
        const W = M.getAttribute("data-ashlar-data-store-indexes") || "";
        R[N] = {
          indexes: W.split(",").map((B) => B.trim()).filter(Boolean)
        };
      }
    }
    return R;
  }
  let u = null, g = null;
  function f(R) {
    if (!R) return Lt;
    const M = R.getAttribute("data-ashlar-data-store-db");
    if (M === null) return Lt;
    const N = M.trim();
    return N || (j('[ashlar-data-store] Empty data-ashlar-data-store-db attribute — falling back to "' + Lt + '"', R), Lt);
  }
  function d(R) {
    if (g) return g;
    const M = R || (typeof document < "u" ? document.querySelector(`[${t}]`) : null);
    return u = f(M), g = ms({
      name: u,
      getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
      getRequiredStores: r,
      metaStore: c,
      onBlocked: () => q(document, "ashlar-data-store:blocked", { db: u }),
      warn: (N) => j(N)
    }), g;
  }
  const h = () => d().get();
  async function w(R) {
    if (!he() || !R) return R;
    const M = { ...R }, N = M.id, W = await Xa(M);
    return !W || !W.encrypted ? R : {
      ...W,
      id: N
    };
  }
  async function p(R) {
    return !R || !R.encrypted || !he() ? R : Ya(R, { silent: !0 });
  }
  const m = (R, M) => h().then((N) => N ? N.transaction(R, M).objectStore(R) : null);
  function A(R) {
    return new Promise((M, N) => {
      R.onsuccess = () => M(R.result), R.onerror = () => N(R.error);
    });
  }
  const S = (R) => m(R, "readonly").then((M) => M ? A(M.getAll()) : []).then((M) => he() ? Promise.all(M.map((N) => p(N))) : M), C = (R) => {
    if (typeof R == "string" && R.trim() !== "") {
      const M = Number(R);
      return Number.isFinite(M) && String(M) === R.trim() ? M : void 0;
    }
    if (typeof R == "number" && Number.isFinite(R)) return String(R);
  }, I = (R, M) => m(R, "readonly").then((N) => N ? A(N.get(M)).then((W) => {
    if (W !== void 0) return W;
    const B = C(M);
    return B === void 0 ? null : A(N.get(B));
  }) : null).then((N) => N ? p(N) : null), b = (R) => m(R, "readonly").then((M) => M ? A(M.count()) : 0), _ = (R) => m(c, "readonly").then((M) => M ? A(M.get(R)) : null);
  function E(R) {
    if (R._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function v(R, {
    records: M = [],
    ids: N = [],
    resolveIds: W = !1,
    reset: B = !1,
    snapshot: $ = !0,
    syncedAt: At = R.lastSyncedAt,
    total: le
  } = {}) {
    E(R);
    const Pt = he() ? await Promise.all(M.map(w)) : M, ce = await h();
    if (E(R), !ce) throw new Error("IndexedDB is unavailable");
    const Et = R._writing = ce.transaction($ ? [R._name, c] : R._name, "readwrite"), qn = new Promise((ut, Qt) => {
      Et.oncomplete = ut, Et.onabort = () => Qt(Et.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const ut = Et.objectStore(R._name);
      B && ut.clear();
      for (const Bt of Pt) ut.put(Bt);
      if (W && N.length) {
        const Bt = await Promise.all(N.map((de) => A(ut.getKey(de))));
        N = N.map((de, Sa) => Bt[Sa] === void 0 ? C(de) : de);
      }
      for (const Bt of N) Bt !== void 0 && ut.delete(Bt);
      const Qt = le !== void 0 ? le : await A(ut.count());
      return $ && Et.objectStore(c).put({
        key: R._name,
        schema_version: i,
        last_synced_at: At,
        has_cache: !B || At !== null,
        record_count: Qt
      }), await qn, E(R), Qt;
    } catch (ut) {
      try {
        Et.abort();
      } catch {
      }
      throw await qn.catch(() => {
      }), R._destroyed || o(Et.error || ut), Et.error || ut;
    } finally {
      R._writing = null;
    }
  }
  function y(R) {
    if (this.dom = R, this._name = R.id, this._name || j("[ashlar-data-store] missing id — the store cannot be addressed", R), X(this, R, l), !g)
      d(R);
    else {
      const M = f(R);
      M !== u && j(`[ashlar-data-store] Conflicting data-ashlar-data-store-db="${M}" on #${this._name || "(anonymous)"} ignored — using "${u}"`, R);
    }
    return this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), s[this._name] = this, T(this), this.ready = U(this), this;
  }
  function T(R) {
    R._handlers = {
      create: (M) => k(R, "create", M.detail, () => D(R, M.detail)),
      update: (M) => k(R, "update", M.detail, () => O(R, M.detail)),
      delete: (M) => k(R, "delete", M.detail, () => F(R, M.detail)),
      "bulk-delete": (M) => k(R, "bulk-delete", M.detail, () => P(R, M.detail)),
      "force-sync": () => R.forceSync(),
      "apply-query": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records)) return;
        const W = R.applyQuery(N.records, N.meta);
        typeof N.respondWith == "function" && N.respondWith(W);
      },
      "apply-sync": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records) || !Array.isArray(N.deletedIds)) return;
        const W = R.applySync(N.records, N.deletedIds, N.syncedAt, N.meta);
        typeof N.respondWith == "function" && N.respondWith(W);
      },
      "sync-failed": (M) => {
        R.isSyncing = !1, q(R.dom, "ashlar-data-store:sync-error", {
          store: R._name,
          error: M.detail && M.detail.error,
          status: M.detail && M.detail.status
        });
      }
    };
    for (const [M, N] of Object.entries(R._handlers))
      R.dom.addEventListener(`ashlar-data-store:request-${M}`, N);
  }
  function L(R, M) {
    const N = R._mutationChain.then(async () => (E(R), await R.ready, E(R), M()));
    return R._mutationChain = N.then(() => {
    }, () => {
    }), N;
  }
  function k(R, M, N, W) {
    return L(R, async () => {
      if (await R._population, E(R), R.initializationError) throw R.initializationError;
      return W();
    }).catch((B) => {
      R._destroyed || (console.error("[ashlar-data-store] " + M + " failed:", B), q(R.dom, "ashlar-data-store:mutation-error", {
        store: R._name,
        action: M,
        requestId: N && N.requestId,
        error: B
      }));
    });
  }
  async function x(R, M) {
    const N = await v(R, M);
    E(R), R.totalCount = N, R.hasCache = R.isLoaded = R.canServe = !0;
  }
  async function D(R, { tempId: M, data: N = {}, requestId: W } = {}) {
    const B = { ...N, id: M };
    await x(R, { records: [B] }), R._destroyed || q(R.dom, "ashlar-data-store:created", { store: R._name, record: B, tempId: M, requestId: W });
  }
  async function O(R, { id: M, data: N = {}, requestId: W } = {}) {
    const B = await I(R._name, M);
    if (!B) throw new Error(`Record not found: ${M}`);
    const $ = { ...B, ...N, id: N.id === void 0 ? B.id : N.id };
    await x(R, { records: [$], ids: $.id !== B.id ? [B.id] : [] }), R._destroyed || q(R.dom, "ashlar-data-store:updated", { store: R._name, record: $, previous: B, requestId: W });
  }
  async function F(R, { id: M, requestId: N } = {}) {
    const W = await I(R._name, M);
    W && await x(R, { ids: [W.id] }), R._destroyed || q(R.dom, "ashlar-data-store:deleted", {
      store: R._name,
      id: W ? W.id : M,
      requestId: N,
      ...!W && { missing: !0 }
    });
  }
  async function P(R, { ids: M = [], requestId: N } = {}) {
    const B = (await Promise.all(M.map(($) => I(R._name, $)))).filter(Boolean).map(($) => $.id);
    B.length && await x(R, { ids: B }), R._destroyed || q(R.dom, "ashlar-data-store:deleted", { store: R._name, ids: B, requestId: N });
  }
  function H(R) {
    let M = null;
    const N = R.dom.getAttribute("data-ashlar-data-store-seed");
    if (N && (M = document.getElementById(N), !M))
      try {
        M = document.querySelector(N);
      } catch {
      }
    return M || (M = R.dom.querySelector('script[type="application/json"]') || R.dom.querySelector("script")), M && M.textContent ? ps(M.textContent) : null;
  }
  function U(R) {
    const M = H(R);
    return R._seedRecords = M, R._population = Promise.resolve(), M ? (R.lastSyncedAt = Math.floor(Date.now() / 1e3), R.totalCount = M.length, R.hasCache = !0, R.isLoaded = !0, R.canServe = !0, R.isInitialized = !0, R._readyTimer = setTimeout(() => {
      R._destroyed || (q(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "seed" }), R._destroyed || q(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: !0, lastSyncedAt: R.lastSyncedAt, count: R.totalCount, source: "seed" }));
    }, 0), R._population = h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return v(R, { records: M, reset: !0 });
    }).then(() => {
      R._destroyed || (R._seedRecords = null);
    }), R._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return _(R._name);
    }).then(async (N) => {
      if (!R._destroyed) {
        if (N && N.schema_version !== i) {
          if (await v(R, { reset: !0 }), R._destroyed) return;
          N = null;
        }
        R.lastSyncedAt = (N == null ? void 0 : N.last_synced_at) || null, R.totalCount = (N == null ? void 0 : N.record_count) || 0, R.hasCache = (N == null ? void 0 : N.has_cache) === !0 || R.totalCount > 0, !(R.hasCache && (R.isLoaded = R.canServe = !0, q(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "cache" }), R._destroyed)) && (R.isInitialized = !0, q(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: R.hasCache, lastSyncedAt: R.lastSyncedAt, count: R.totalCount }));
      }
    }).catch((N) => {
      if (!R._destroyed)
        return R.isInitialized = !0, R.isLoaded = !1, R.canServe = !1, R.hasCache = !1, R.isSyncing = !1, R.initializationError = N, q(R.dom, "ashlar-data-store:initialization-error", { store: R._name, error: N }), { ok: !1, error: N };
    });
  }
  function K(R) {
    R.isSyncing = !0, q(R.dom, "ashlar-data-store:request-remote-sync", { since: R.lastSyncedAt });
  }
  const V = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function J(R, M, N) {
    return ds(R, M, N);
  }
  function tt(R, M) {
    return hs(M, R.presenters && R.presenters.computed);
  }
  function gt(R, M, N) {
    return us(M, N, R._searchFields, V);
  }
  const Ft = (R) => R._seedRecords ? Promise.resolve(R._seedRecords) : S(R._name), va = (R, M) => {
    if (!R._seedRecords) return I(R._name, M);
    const N = C(M), W = R._seedRecords.find((B) => B.id === M) || (N === void 0 ? null : R._seedRecords.find((B) => B.id === N));
    return Promise.resolve(W || null);
  };
  function In(R) {
    R._seedRecords = null, R._population = Promise.resolve();
  }
  y.prototype.getAll = function(R = {}) {
    const M = this;
    return Ft(M).then((N) => {
      const W = gt(M, N, R);
      return {
        data: tt(M, W.records),
        total: W.total,
        filtered: W.filtered
      };
    });
  }, y.prototype.getById = function(R) {
    return va(this, R).then((M) => M ? tt(this, [M])[0] : null);
  }, y.prototype.count = function(R) {
    return !(R && Object.keys(R).length > 0) && !this._seedRecords ? b(this._name) : Ft(this).then((N) => _a(N, R).length);
  }, y.prototype.aggregate = function(R, M) {
    return Ft(this).then((N) => J(N, R, M));
  }, y.prototype.setPresenters = function(R) {
    this.presenters = R;
  }, Object.defineProperty(y.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), y.prototype.applySync = function(R, M, N, W) {
    W = W || {};
    const B = this;
    return L(B, async () => {
      await B._population;
      const $ = await v(B, { records: R, ids: M, resolveIds: !0, syncedAt: N, total: W.total });
      E(B), B.totalCount = $, B.hasCache = !0;
      const At = !B.isLoaded;
      return B.isLoaded = !0, B.canServe = !0, B.isSyncing = !1, B.lastSyncedAt = N, At ? (q(B.dom, "ashlar-data-store:loaded", { store: B._name, count: B.totalCount, meta: W }), B._destroyed || q(B.dom, "ashlar-data-store:ready", { store: B._name, count: B.totalCount, source: "server", meta: W })) : q(B.dom, "ashlar-data-store:synced", {
        store: B._name,
        added: R.length,
        deleted: M.length,
        changed: !0,
        meta: W
      }), { ok: !0 };
    }).catch(($) => {
      if (B._destroyed) return ir($);
      B.isSyncing = !1;
      const At = $ && $.message ? $.message : String($);
      return console.error("[ashlar-data-store] applySync failed:", $), q(B.dom, "ashlar-data-store:sync-error", {
        store: B._name,
        error: At
      }), ir($);
    });
  }, y.prototype.applyQuery = function(R, M) {
    M = M || {};
    const N = this;
    return L(N, async () => {
      try {
        await N._population;
      } catch {
        return N._destroyed ? [] : tt(N, R);
      }
      const W = await v(N, { records: R, snapshot: !1, total: M.total });
      return E(N), N.totalCount = W, R.length > 0 && (N.canServe = !0), tt(N, R);
    }).catch((W) => (N._destroyed || console.error("[ashlar-data-store] applyQuery failed:", W), []));
  }, y.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || K(this);
  }, y.prototype.fullReload = function() {
    const R = this;
    return L(R, async () => {
      await R._population.catch(() => {
      }), await v(R, { reset: !0, syncedAt: null }), In(R), R.isLoaded = R.hasCache = R.canServe = !1, R.lastSyncedAt = null, R.totalCount = 0, K(R);
    }).catch((M) => {
      if (!R._destroyed) throw M;
    });
  }, y.prototype.destroy = function() {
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
      s[this._name] === this && delete s[this._name], delete this.dom[e];
    }
  };
  function Aa() {
    const R = Object.values(s);
    for (const B of R) clearTimeout(B._readyTimer);
    const M = R.map((B) => Promise.all([B.ready, B._population.catch(() => {
    }), B._mutationChain])), N = Promise.all(M).then(() => h()).then((B) => {
      if (!B) return !1;
      const $ = Array.from(B.objectStoreNames);
      return new Promise((At, le) => {
        const Pt = B.transaction($, "readwrite");
        $.forEach((ce) => Pt.objectStore(ce).clear()), Pt.oncomplete = () => At(!0), Pt.onabort = () => le(Pt.error);
      });
    }).then((B) => {
      B && R.forEach(($) => {
        $._destroyed || (In($), $.isLoaded = !1, $.canServe = !1, $.isInitialized = !0, $.initializationError = null, $.hasCache = !1, $.isSyncing = !1, $.lastSyncedAt = null, $.totalCount = 0);
      });
    }), W = N.catch(() => {
    });
    for (const B of R) B._mutationChain = W;
    return N;
  }
  const Ea = "data-ashlar-data-store-frozen";
  function Fe(R, M) {
    R.setAttribute(Ea, M);
  }
  const oe = z(t, e, y, "ashlar-data-store", {
    attributes: a
  });
  oe.clearAll = Aa, oe.init = oe, oe.setStorageKey = zn, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = zn);
})();
const gs = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Ct(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const a = String(e);
    return n === 0 ? a.replace(/\/+$/, "") : a.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function _s(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, gs);
  if (e && typeof e == "object")
    for (const l in e)
      e[l] !== void 0 && e[l] !== null && e[l] !== "" && (n[l] = e[l]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((l) => {
    const c = t.filters[l];
    Array.isArray(c) && c.length > 0 && a.append(l, c.join(","));
  }), a.toString();
}
function bs(t, e, n) {
  let a = Ct(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function sr(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(d) {
    const h = d[e];
    h && h.refreshConfig();
  }
  function l(d) {
    return d.getAttribute("data-ashlar-api-path") || d.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const c = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: Q, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: l, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: l, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: Q, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = Y(c);
  function s(d) {
    return d.ok ? d.status === 204 ? null : d.json() : d.json().catch(() => null).then((h) => {
      const w = new Error("HTTP " + d.status + ": " + d.statusText);
      throw w.status = d.status, w.data = h, w;
    });
  }
  const o = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function u(d, h) {
    return !d || h == null ? d || "query" : (o.has(d) || o.set(d, ++r), "page:" + o.get(d) + ":" + h);
  }
  function g(d) {
    return this.dom = d, X(this, d, i), d[e] = this, d[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, f(this), this;
  }
  g.prototype.refreshConfig = function() {
    const d = this.dom;
    this.credentials = "same-origin", this.headers = pr(this.rawHeaders);
    const h = {}, w = d.getAttribute("data-ashlar-api-param-offset");
    w && (h.offset = w);
    const p = d.getAttribute("data-ashlar-api-param-limit");
    p && (h.limit = p);
    const m = d.getAttribute("data-ashlar-api-param-search");
    m && (h.search = m);
    const A = d.getAttribute("data-ashlar-api-param-sort-field");
    A && (h.sortField = A);
    const S = d.getAttribute("data-ashlar-api-param-sort-dir");
    S && (h.sortDir = S), this.paramKeys = h;
    const C = d.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = C !== null ? +C : 200, q(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, g.prototype._reqHeaders = function(d) {
    const h = Object.assign({}, this.headers);
    return !h.Accept && !h.accept && (h.Accept = "application/json"), !h["Content-Type"] && !h["content-type"] && (h["Content-Type"] = "application/json"), d && (h["X-Idempotency-Key"] = d), h;
  }, g.prototype.cancel = function(d) {
    return d && this._inflight.has(d) ? (this._inflight.get(d).abort(), this._inflight.delete(d), !0) : !1;
  }, g.prototype.fetchDelta = function(d, h) {
    const w = this;
    let p = Ct(w.baseUrl, w.path);
    d != null && d !== "" && (p += (p.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(d));
    const m = h || "sync";
    w._inflight.has(m) && w._inflight.get(m).abort();
    const A = new AbortController();
    return w._inflight.set(m, A), window.fetch(p, {
      method: "GET",
      headers: w._reqHeaders(),
      credentials: w.credentials,
      signal: A.signal
    }).then(s).finally(function() {
      w._inflight.get(m) === A && w._inflight.delete(m);
    });
  }, g.prototype.query = function(d, h) {
    const w = this, p = _s(d, w.paramKeys), m = bs(w.baseUrl, w.path, p), A = u(h, d && d.offset);
    w._inflight.has(A) && w._inflight.get(A).abort();
    const S = new AbortController();
    return w._inflight.set(A, S), window.fetch(m, {
      method: "GET",
      headers: w._reqHeaders(),
      credentials: w.credentials,
      signal: S.signal
    }).then(s).finally(function() {
      w._inflight.get(A) === S && w._inflight.delete(A);
    });
  }, g.prototype.create = function(d, h, w) {
    const p = this;
    return window.fetch(Ct(p.baseUrl, h || p.path), {
      method: "POST",
      headers: p._reqHeaders(w),
      credentials: p.credentials,
      body: JSON.stringify(d)
    }).then(s);
  }, g.prototype.update = function(d, h, w, p, m) {
    const A = this;
    w != null && (h = Object.assign({}, h, { expected_version: w }));
    const S = p ? Ct(A.baseUrl, p) : Ct(A.baseUrl, A.path, d);
    return window.fetch(S, {
      method: "PUT",
      headers: A._reqHeaders(m),
      credentials: A.credentials,
      body: JSON.stringify(h)
    }).then(s);
  }, g.prototype.delete = function(d, h, w) {
    const p = this;
    return window.fetch(Ct(p.baseUrl, h || p.path, d), {
      method: "DELETE",
      headers: p._reqHeaders(w),
      credentials: p.credentials
    }).then(s);
  }, g.prototype.bulkDelete = function(d, h, w) {
    const p = this;
    return window.fetch(Ct(p.baseUrl, h || p.path, "bulk-delete"), {
      method: "DELETE",
      headers: p._reqHeaders(w),
      credentials: p.credentials,
      body: JSON.stringify({ ids: d })
    }).then(s);
  };
  function f(d) {
    d._handlers = {
      sync: function(h) {
        const w = h.detail || {}, p = w.meta && w.meta.targetEl ? w.meta.targetEl : null;
        d.fetchDelta(w.since, p).then(function(m) {
          q(d.dom, "ashlar-api-connector:fetched", { data: m, since: w.since, meta: w.meta || null });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(d.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            since: w.since,
            meta: w.meta || null
          });
        });
      },
      query: function(h) {
        const w = h.detail || {}, p = w.query || w, m = w.meta && w.meta.targetEl ? w.meta.targetEl : null, A = u(m, p.offset), S = d.queryDebounce;
        function C(b, _, E) {
          d.query(_, E).then(function(v) {
            const y = v || {};
            q(d.dom, "ashlar-api-connector:fetched", {
              data: y.data || (Array.isArray(y) ? y : []),
              total: y.total,
              filtered: y.filtered,
              offset: _.offset,
              queryGen: _.queryGen,
              meta: b.meta || null
            });
          }).catch(function(v) {
            v && v.name === "AbortError" || q(d.dom, "ashlar-api-connector:error", {
              action: "query",
              error: v.message,
              status: v.status || 0,
              data: v.data || null,
              meta: b.meta || null
            });
          });
        }
        if (S === 0) {
          C(w, p, m);
          return;
        }
        d._queryTimers.has(A) && clearTimeout(d._queryTimers.get(A));
        const I = setTimeout(function() {
          d._queryTimers.delete(A), C(w, p, m);
        }, S);
        d._queryTimers.set(A, I);
      },
      cancel: function(h) {
        const w = h.detail || {}, p = w.meta && w.meta.targetEl ? w.meta.targetEl : w.targetEl || w.key;
        p && d.cancel(p);
      },
      create: function(h) {
        const w = h.detail || {};
        d.create(w.data, w.url, w.idempotencyKey).then(function(p) {
          const m = sr(p);
          q(d.dom, "ashlar-api-connector:created", {
            record: m.record,
            tempId: w.tempId,
            message: m.message,
            meta: w.meta || null
          });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(d.dom, "ashlar-api-connector:error", {
            action: "create",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            tempId: w.tempId,
            meta: w.meta || null
          });
        });
      },
      update: function(h) {
        const w = h.detail || {};
        d.update(w.id, w.data, w.expected_version, w.url, w.idempotencyKey).then(function(p) {
          const m = sr(p);
          q(d.dom, "ashlar-api-connector:updated", {
            record: m.record,
            id: w.id,
            message: m.message,
            meta: w.meta || null
          });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(d.dom, "ashlar-api-connector:error", {
            action: "update",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            id: w.id,
            conflictData: p.status === 409 ? p.data : null,
            meta: w.meta || null
          });
        });
      },
      delete: function(h) {
        const w = h.detail || {};
        d.delete(w.id, w.url, w.idempotencyKey).then(function(p) {
          const m = p && p.message ? p.message : null;
          q(d.dom, "ashlar-api-connector:deleted", {
            response: p,
            id: w.id,
            message: m,
            meta: w.meta || null
          });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(d.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            id: w.id,
            meta: w.meta || null
          });
        });
      },
      bulkDelete: function(h) {
        const w = h.detail || {};
        d.bulkDelete(w.ids, w.url, w.idempotencyKey).then(function(p) {
          const m = p && p.message ? p.message : null;
          q(d.dom, "ashlar-api-connector:bulk-deleted", {
            response: p,
            ids: w.ids,
            message: m,
            meta: w.meta || null
          });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(d.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            ids: w.ids,
            meta: w.meta || null
          });
        });
      }
    }, d.dom.addEventListener("ashlar-api-connector:request-sync", d._handlers.sync), d.dom.addEventListener("ashlar-api-connector:request-query", d._handlers.query), d.dom.addEventListener("ashlar-api-connector:request-cancel", d._handlers.cancel), d.dom.addEventListener("ashlar-api-connector:request-create", d._handlers.create), d.dom.addEventListener("ashlar-api-connector:request-update", d._handlers.update), d.dom.addEventListener("ashlar-api-connector:request-delete", d._handlers.delete), d.dom.addEventListener("ashlar-api-connector:request-bulk-delete", d._handlers.bulkDelete);
  }
  g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const d = this;
    d._inflight && (d._inflight.forEach(function(h) {
      h.abort();
    }), d._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(h) {
      h && clearTimeout(h);
    }), this._queryTimers.clear()), this._handlers && (d.dom.removeEventListener("ashlar-api-connector:request-sync", d._handlers.sync), d.dom.removeEventListener("ashlar-api-connector:request-query", d._handlers.query), d.dom.removeEventListener("ashlar-api-connector:request-cancel", d._handlers.cancel), d.dom.removeEventListener("ashlar-api-connector:request-create", d._handlers.create), d.dom.removeEventListener("ashlar-api-connector:request-update", d._handlers.update), d.dom.removeEventListener("ashlar-api-connector:request-delete", d._handlers.delete), d.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", d._handlers.bulkDelete), d._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, g, "ashlar-api-connector", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(h) {
    const w = h[e];
    w && w.refreshConfig();
  }
  const l = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: Q, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: Q, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: Q, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, c = Y(l);
  function i(h) {
    const w = h && h.content !== void 0 ? h.content : h, p = h && h.message ? h.message : null;
    return { content: w, message: p };
  }
  function s(h) {
    return this.dom = h, X(this, h, c), h[e] = this, h[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, d(this), this;
  }
  s.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin";
    const w = h.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = pr(w, "ashlar-couchdb-connector"), this.auth && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), w.toLowerCase().includes("authorization") && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(h, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function o(h, w, p) {
    const m = Object.assign({}, Xt(h.headers, h.auth), p || {});
    return w && (m["Idempotency-Key"] = w), m;
  }
  s.prototype.fetchDelta = function(h) {
    const w = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const p = this._deltaController.signal, m = ["include_docs=true", "feed=normal"];
    h && m.push("since=" + encodeURIComponent(h));
    const A = St(w.url, w.db, "_changes") + "?" + m.join("&");
    return window.fetch(A, { method: "GET", headers: Xt(w.headers, w.auth), credentials: w.credentials, signal: p }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const C = S.results || [];
      return {
        data: C.filter((I) => !I.deleted && I.doc).map((I) => Object.assign({}, I.doc, { id: I.doc._id })),
        deleted: C.filter((I) => I.deleted).map((I) => I.id),
        synced_at: S.last_seq || h || ""
      };
    }).finally(() => {
      w._deltaController && w._deltaController.signal === p && (w._deltaController = null);
    });
  };
  function r(h, w, p) {
    const m = Object.assign({ _id: w.id }, w);
    return m._id || delete m._id, window.fetch(St(h.url, h.db), {
      method: "POST",
      headers: o(h, p),
      credentials: h.credentials,
      body: JSON.stringify(m)
    }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const S = i(A), C = S.content;
      return { record: Object.assign({}, m, { id: C.id, _id: C.id, _rev: C.rev }), message: S.message };
    });
  }
  s.prototype.create = function(h, w) {
    return r(this, h, w).then((p) => p.record);
  };
  function u(h, w, p, m) {
    const A = Object.assign({ id: String(w), _id: String(w) }, p), S = A._rev || A.rev;
    return (S ? Promise.resolve(S) : window.fetch(St(h.url, h.db, null, w), { method: "GET", headers: Xt(h.headers, h.auth), credentials: h.credentials }).then((I) => {
      if (!I.ok) throw new Error("Could not retrieve document for revision mapping");
      return I.json().then((b) => b._rev);
    })).then((I) => {
      const b = Object.assign({}, A, { _rev: I });
      delete b.rev;
      const _ = o(h, m, { "If-Match": I });
      return window.fetch(St(h.url, h.db, null, w), {
        method: "PUT",
        headers: _,
        credentials: h.credentials,
        body: JSON.stringify(b)
      }).then((E) => {
        if (E.ok) return E.json().then((v) => {
          const y = i(v);
          return { record: Object.assign({}, b, { _rev: y.content.rev }), message: y.message };
        });
        if (E.status === 409) return E.json().then((v) => {
          const y = new Error("Conflict");
          throw y.status = 409, y.data = v, y;
        });
        throw new Error("HTTP " + E.status + ": " + E.statusText);
      });
    });
  }
  s.prototype.update = function(h, w, p) {
    return u(this, h, w, p).then((m) => m.record);
  };
  function g(h, w, p, m) {
    return (p ? Promise.resolve(p) : window.fetch(St(h.url, h.db, null, w), { method: "GET", headers: Xt(h.headers, h.auth), credentials: h.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((C) => C._rev);
    })).then((S) => {
      const C = St(h.url, h.db, null, w) + "?rev=" + encodeURIComponent(S);
      return window.fetch(C, { method: "DELETE", headers: o(h, m), credentials: h.credentials }).then((I) => {
        if (!I.ok) throw new Error("HTTP " + I.status + ": " + I.statusText);
        return I.json();
      }).then((I) => {
        const b = i(I);
        return { response: b.content, message: b.message };
      });
    });
  }
  s.prototype.delete = function(h, w, p) {
    return g(this, h, w, p).then((m) => m.response);
  };
  function f(h, w, p) {
    return !w || w.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(St(h.url, h.db, "_all_docs"), {
      method: "POST",
      headers: Xt(h.headers, h.auth),
      credentials: h.credentials,
      body: JSON.stringify({ keys: w })
    }).then((m) => {
      if (!m.ok) throw new Error("HTTP " + m.status + ": " + m.statusText);
      return m.json();
    }).then((m) => {
      const S = (m.rows || []).filter((C) => !C.error && C.value && C.value.rev).map((C) => ({ _id: C.id, _rev: C.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(St(h.url, h.db, "_bulk_docs"), {
        method: "POST",
        headers: o(h, p),
        credentials: h.credentials,
        body: JSON.stringify({ docs: S })
      }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const I = i(C);
        return { response: { ok: !0, results: I.content, deletedCount: S.length }, message: I.message };
      });
    });
  }
  s.prototype.bulkDelete = function(h, w) {
    return f(this, h, w).then((p) => p.response);
  };
  function d(h) {
    h._handlers = {
      sync: function(w) {
        const p = w.detail || {};
        h.fetchDelta(p.since).then(function(m) {
          q(h.dom, "ashlar-couchdb-connector:fetched", { data: m, since: p.since, meta: p.meta || null });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(h.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: m.message,
            status: m.status || 0,
            since: p.since,
            meta: p.meta || null
          });
        });
      },
      create: function(w) {
        const p = w.detail || {};
        r(h, p.data, p.idempotencyKey).then(function(m) {
          q(h.dom, "ashlar-couchdb-connector:created", { record: m.record, tempId: p.tempId, message: m.message, meta: p.meta || null });
        }).catch(function(m) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: m.message,
            status: m.status || 0,
            tempId: p.tempId,
            meta: p.meta || null
          });
        });
      },
      update: function(w) {
        const p = w.detail || {}, m = Object.assign({}, p.data);
        p.expected_version !== void 0 && (m._rev = p.expected_version), u(h, p.id, m, p.idempotencyKey).then(function(A) {
          q(h.dom, "ashlar-couchdb-connector:updated", { record: A.record, id: p.id, message: A.message, meta: p.meta || null });
        }).catch(function(A) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: A.message,
            status: A.status || 0,
            id: p.id,
            data: A.status === 409 ? A.data : null,
            conflictData: A.status === 409 ? A.data : null,
            meta: p.meta || null
          });
        });
      },
      delete: function(w) {
        const p = w.detail || {};
        g(h, p.id, p.rev, p.idempotencyKey).then(function(m) {
          q(h.dom, "ashlar-couchdb-connector:deleted", { response: m.response, id: p.id, message: m.message, meta: p.meta || null });
        }).catch(function(m) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: m.message,
            status: m.status || 0,
            id: p.id,
            meta: p.meta || null
          });
        });
      },
      bulkDelete: function(w) {
        const p = w.detail || {};
        f(h, p.ids, p.idempotencyKey).then(function(m) {
          q(h.dom, "ashlar-couchdb-connector:bulk-deleted", { response: m.response, ids: p.ids, message: m.message, meta: p.meta || null });
        }).catch(function(m) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: m.message,
            status: m.status || 0,
            ids: p.ids,
            meta: p.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ashlar-couchdb-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ashlar-couchdb-connector:request-create", h._handlers.create), h.dom.addEventListener("ashlar-couchdb-connector:request-update", h._handlers.update), h.dom.addEventListener("ashlar-couchdb-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._deltaController && (h._deltaController.abort(), h._deltaController = null), h._handlers && (h.dom.removeEventListener("ashlar-couchdb-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ashlar-couchdb-connector:request-create", h._handlers.create), h.dom.removeEventListener("ashlar-couchdb-connector:request-update", h._handlers.update), h.dom.removeEventListener("ashlar-couchdb-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, s, "ashlar-couchdb-connector", {
    attributes: l
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, l = 3e4;
  function c(f) {
    const d = f[e];
    d && (d.command === "connect" ? d._open() : d._disconnect());
  }
  function i(f) {
    const d = f[e];
    !d || d.command !== "connect" || (d._drop("url-changed"), d._open());
  }
  const s = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: c, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: Q, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, o = Y(s), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function u(f, d) {
    return f === "sync" ? { since: d.since } : f === "query" ? { query: d.query || {} } : f === "create" ? { data: d.data, idempotencyKey: d.idempotencyKey } : f === "update" ? { id: d.id, data: d.data, expected_version: d.expected_version, idempotencyKey: d.idempotencyKey } : f === "delete" ? { id: d.id, idempotencyKey: d.idempotencyKey } : { ids: d.ids, idempotencyKey: d.idempotencyKey };
  }
  function g(f) {
    this.dom = f, X(this, f, o), f[e] = this, f[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const d = this;
    this._onRequest = function(h) {
      d._request(r[h.type], h.detail || {});
    };
    for (const h in r) f.addEventListener(h, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  g.prototype._open = function() {
    if (this._socket || this._timer) return;
    const f = this, d = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ashlar-websocket-connector:connecting", { url: d, attempt: this._attempt });
    let h;
    try {
      h = new WebSocket(d);
    } catch (w) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, w.message), this._held = [], q(this.dom, "ashlar-websocket-connector:disconnected", { url: d, code: 0, reason: w.message, willReconnect: !1 });
      return;
    }
    this._socket = h, h.onopen = function() {
      f._status = "connected", f._attempt = 0, q(f.dom, "ashlar-websocket-connector:connected", { url: d });
      const w = f._held;
      f._held = [];
      for (let p = 0; p < w.length; p++) f._send(w[p]);
    }, h.onmessage = function(w) {
      f._receive(w.data);
    }, h.onclose = function(w) {
      f._socket = null, f._status = "disconnected", f._failPending("connection closed");
      const p = f.command === "connect";
      q(f.dom, "ashlar-websocket-connector:disconnected", { url: d, code: w.code, reason: w.reason, willReconnect: p }), p && f._scheduleReconnect();
    };
  }, g.prototype._scheduleReconnect = function() {
    const f = this, d = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), l);
    this._timer = setTimeout(function() {
      f._timer = null, f._open();
    }, d);
  }, g.prototype._drop = function(f) {
    const d = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, f), this._socket = null), d && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: f, willReconnect: !1 }));
  }, g.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, g.prototype._request = function(f, d) {
    const h = { ref: String(++this._seq), type: f, detail: d };
    this._status === "connected" ? this._send(h) : this.command === "connect" ? this._held.push(h) : this._fail(h, 0, "disconnected", null);
  }, g.prototype._send = function(f) {
    this._pending.set(f.ref, f), this._socket.send(JSON.stringify(Object.assign({ ref: f.ref, type: f.type }, u(f.type, f.detail))));
  }, g.prototype._receive = function(f) {
    let d;
    try {
      d = JSON.parse(f);
    } catch {
      j("[ashlar-websocket-connector] Ignored a frame that is not JSON:", f);
      return;
    }
    if (d.ref !== void 0) {
      const h = this._pending.get(String(d.ref));
      if (!h) return;
      this._pending.delete(h.ref), d.ok ? this._resolve(h, d.content, d.message || null) : this._fail(h, d.status || 0, d.error, d.data);
      return;
    }
    d.type === "changes" && q(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: d.data || [], deleted: d.deleted || [], synced_at: d.synced_at },
      since: null,
      meta: null
    });
  }, g.prototype._resolve = function(f, d, h) {
    const w = f.detail, p = w.meta || null, m = this.dom;
    if (f.type === "sync")
      q(m, "ashlar-websocket-connector:fetched", { data: d, since: w.since, meta: p });
    else if (f.type === "query") {
      const A = w.query || {}, S = d || {};
      q(m, "ashlar-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: A.offset,
        queryGen: A.queryGen,
        meta: p
      });
    } else f.type === "create" ? q(m, "ashlar-websocket-connector:created", { record: d, tempId: w.tempId, message: h, meta: p }) : f.type === "update" ? q(m, "ashlar-websocket-connector:updated", { record: d, id: w.id, message: h, meta: p }) : f.type === "delete" ? q(m, "ashlar-websocket-connector:deleted", { response: d, id: w.id, message: h, meta: p }) : q(m, "ashlar-websocket-connector:bulk-deleted", { response: d, ids: w.ids, message: h, meta: p });
  }, g.prototype._fail = function(f, d, h, w) {
    const p = f.detail;
    q(this.dom, "ashlar-websocket-connector:error", {
      action: f.type,
      error: h,
      status: d,
      data: w || null,
      conflictData: d === 409 && w || null,
      since: p.since,
      id: p.id,
      ids: p.ids,
      tempId: p.tempId,
      meta: p.meta || null
    });
  }, g.prototype._failAll = function(f, d) {
    for (let h = 0; h < f.length; h++) this._fail(f[h], 0, d, null);
  }, g.prototype._failPending = function(f) {
    const d = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(d, f);
  }, g.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const f in r) this.dom.removeEventListener(f, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, z(t, e, g, "ashlar-websocket-connector", {
    attributes: s
  });
})();
function ys(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function ws(t, e) {
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function vs(t, e) {
  const n = t || {}, a = e || {}, l = n.filters && typeof n.filters == "object" ? n.filters : {}, c = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, l, c),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class As {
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
    const l = this._pending.get(a);
    return l ? (this._pending.delete(a), n ? l.reject(e.error || new Error("Store mutation failed")) : l.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = "data-ashlar-data-coordinator-search", l = "data-ashlar-data-coordinator-filters", c = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", s = {
    "data-ashlar-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ashlar-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ashlar-data-coordinator-mapper": { type: "string", effect: w, description: "Name of the registered data mapper transform" },
    "data-ashlar-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: w, description: "Active search query term" },
    "data-ashlar-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: w, description: "Active encoded filter parameters" },
    "data-ashlar-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: w, description: "Sort field name" },
    "data-ashlar-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: w, description: "Sort direction" },
    "data-ashlar-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ashlar-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, o = Y(s), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function u(m) {
    const A = m.getAttribute("data-ashlar-data-coordinator-connector");
    if (A) return m.querySelector(A) || document.querySelector(A) || document.getElementById(A);
    const S = m.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (S) return S;
    for (const C of m.querySelectorAll("*")) {
      if (C.ashlarConnector) return C;
      for (const I of C.attributes) if (I.name.startsWith("data-ashlar-") && I.name.endsWith("-connector")) return C;
    }
    return null;
  }
  function g(m) {
    var S;
    if (!m) return "ashlar-connector";
    if ((S = m.ashlarConnector) != null && S.namespace) return m.ashlarConnector.namespace;
    const A = m.getAttribute("data-ashlar-connector");
    if (A && A !== "true") return A.startsWith("ashlar-") ? A : "ashlar-" + A + (A.endsWith("-connector") ? "" : "-connector");
    for (const C of m.attributes) if (C.name.startsWith("data-ashlar-") && C.name.endsWith("-connector")) return C.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function f(m) {
    const A = this;
    return this.dom = m, X(this, m, o), this._name || j("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", m), m[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new As(), this._delivering = !1, this._queueQueryRefresh = Ot(() => {
      A._destroyed || A._refreshAll(null, !0);
    }), this.refreshMapper(), d(this), this._checkInitialSync(), this;
  }
  f.prototype._noAutosync = function(m) {
    var A;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((A = m.storeEl) != null && A.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, f.prototype._isStale = function(m) {
    var S, C;
    const A = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((S = m.storeEl) == null ? void 0 : S.getAttribute("data-ashlar-data-store-stale"));
    return A === "never" || A === "-1" ? !1 : !((C = m.store) != null && C.lastSyncedAt) || Date.now() / 1e3 - m.store.lastSyncedAt > (parseInt(A, 10) || 300);
  }, f.prototype._checkInitialSync = function() {
    const m = this, A = this.findChildren();
    A.store && Promise.resolve(A.store.ready).then(() => {
      if (m._destroyed) return;
      const S = m.findChildren();
      S.store && S.connector && !m._noAutosync(S) && !S.store.isSyncing && (!S.store.hasCache || m._isStale(S)) && q(S.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((S) => m._reportError("store-initialize", S, null));
  }, f.prototype.refreshMapper = function() {
    var S, C;
    const m = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, A = m && ((C = (S = window.Ashlar) == null ? void 0 : S.getDataMapper) == null ? void 0 : C.call(S, m)) || null;
    this.mapper = { ingress: (A == null ? void 0 : A.ingress) || ((I) => I), egress: (A == null ? void 0 : A.egress) || ((I) => I) };
  }, f.prototype.findChildren = function() {
    const m = this.dom.querySelector("[data-ashlar-data-store]"), A = u(this.dom), S = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: m, connectorEl: A, queueEl: S, store: (m == null ? void 0 : m.ashlarDataStore) || null, connector: (A == null ? void 0 : A.ashlarConnector) || (A == null ? void 0 : A.ashlarApiConnector) || (A == null ? void 0 : A.ashlarCouchDbConnector) || (A == null ? void 0 : A.ashlarWebsocketConnector) || null, queue: (S == null ? void 0 : S.ashlarApiQueue) || null };
  }, f.prototype._fanOutRemote = function(m, A, S, C) {
    this._destroyed || (this.refreshMapper(), m.queue ? q(m.queueEl, "ashlar-api-queue:request-enqueue", S) : m.connector && q(m.connectorEl, g(m.connectorEl) + ":request-" + A, C));
  }, f.prototype._fanOutCreate = function(m, A, S) {
    const C = "_temp_" + ht(), I = this.mapper.egress(A);
    m.storeEl && q(m.storeEl, "ashlar-data-store:request-create", { tempId: C, data: I }), this._fanOutRemote(m, "create", { chainKey: C, op: "create", targetId: null, payload: I, expectedVersion: null, meta: { tempId: C, action: S } }, { data: I, url: S, meta: { entryId: ht(), queued: !1, op: "create", tempId: C } });
  }, f.prototype._fanOutUpdate = function(m, A, S, C, I) {
    const b = this, _ = (E) => {
      if (b._destroyed) return;
      const v = b.mapper.egress(S);
      m.storeEl && q(m.storeEl, "ashlar-data-store:request-update", { id: A, data: v }), b._fanOutRemote(m, "update", { chainKey: A, op: "update", targetId: A, payload: v, expectedVersion: C, meta: { id: A, action: I, snapshot: E } }, { id: A, data: v, expected_version: C, url: I, meta: { entryId: ht(), queued: !1, op: "update", id: A, snapshot: E } });
    };
    m.store && typeof m.store.getById == "function" ? m.store.getById(A).then((E) => _(E ? Object.assign({}, E) : null)).catch(() => _(null)) : _(null);
  }, f.prototype._fanOutDelete = function(m, A) {
    const S = this, C = (I) => {
      S._destroyed || (m.storeEl && q(m.storeEl, "ashlar-data-store:request-delete", { id: A }), S._fanOutRemote(m, "delete", { chainKey: A, op: "delete", targetId: A, payload: null, expectedVersion: null, meta: { id: A, snapshot: I } }, { id: A, meta: { entryId: ht(), queued: !1, op: "delete", id: A, snapshot: I } }));
    };
    m.store && typeof m.store.getById == "function" ? m.store.getById(A).then((I) => C(I ? Object.assign({}, I) : null)).catch(() => C(null)) : C(null);
  }, f.prototype._fanOutBulkDelete = function(m, A) {
    const S = A.join(",");
    m.storeEl && q(m.storeEl, "ashlar-data-store:request-bulk-delete", { ids: A }), this._fanOutRemote(m, "bulk-delete", { chainKey: S, op: "bulk-delete", targetId: null, payload: { ids: A }, expectedVersion: null, meta: { bulkKey: S, ids: A } }, { ids: A, meta: { entryId: ht(), queued: !1, op: "bulk-delete", bulkKey: S } });
  }, f.prototype._requestStoreMutation = function(m, A, S) {
    if (!m.storeEl) return Promise.reject(new Error("Store element not found"));
    const C = ht(), I = this._mutationReceipts.wait(C);
    return q(m.storeEl, "ashlar-data-store:request-" + A, Object.assign({}, S, { requestId: C })), I;
  }, f.prototype._reportError = function(m, A, S) {
    this._destroyed || q(this.dom, "ashlar-data-coordinator:error", { operation: m, error: A, meta: S || null });
  }, f.prototype._owns = function(m) {
    var S;
    const A = this._name || ((S = this.findChildren().storeEl) == null ? void 0 : S.id);
    return !!m && m === A;
  }, f.prototype._currentQuery = function() {
    const m = this.dom.getAttribute(c), A = this.dom.getAttribute(i), S = new URLSearchParams(this.dom.getAttribute(l) || ""), C = {};
    for (const I of new Set(S.keys())) C[I] = S.getAll(I);
    return { search: this.dom.getAttribute(a) || "", filters: C, sort: m && A ? { field: m, direction: A } : null };
  }, f.prototype._refreshAll = function(m, A) {
    for (const [S, C, I] of r)
      for (const b of this.dom.ownerDocument.querySelectorAll(S))
        if (this._owns(b.getAttribute(C))) {
          if ((I === "table" || I === "list") && b.hasAttribute(I === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            q(b, "ashlar-" + I + (A ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(b, I, null, m);
        }
  }, f.prototype._deliverWrites = function() {
    var A;
    if (this._delivering) return;
    this._delivering = !0;
    const m = this;
    Promise.resolve((A = this.findChildren().store) == null ? void 0 : A.settled).then(() => {
      m._delivering = !1, m._destroyed || m._refreshAll(null, !1);
    });
  }, f.prototype._currentRead = function(m) {
    if (this._destroyed || !m.targetEl) return !1;
    const A = this._boundQueries.get(m.targetEl);
    return A && !this._owns(m.targetEl.getAttribute(A.attr)) ? !1 : m.requestId != null ? (A == null ? void 0 : A.requestId) === m.requestId : m.queryGen == null || (A == null ? void 0 : A.queryGen) == null || A.queryGen === m.queryGen;
  }, f.prototype._deliverRows = function(m, A, S, C) {
    const { targetEl: I, kind: b, offset: _, queryGen: E } = m;
    if (this._currentRead(m) && (_ == null && q(I, "ashlar-" + b + ":set-loading", { loading: !1, queryGen: E }), this._currentRead(m))) {
      const v = { data: A, total: S, filtered: C, offset: _, queryGen: E };
      (b === "list" || b === "table") && typeof m.search == "string" && (v.search = m.search), q(I, "ashlar-" + b + ":set-data", v);
    }
  }, f.prototype._serveElement = function(m, A, S, C) {
    const I = this.findChildren(), b = I.store, _ = this._boundQueries.get(m), E = S || _ || {}, v = S ? S.queryGen : void 0, T = E.offset != null && (_ == null ? void 0 : _.offset) != null && v === _.queryGen ? _.requestId : ht(), L = r.find(([, , F]) => F === A)[1];
    this._boundQueries.set(m, { ...E, queryGen: v, attr: L, requestId: T });
    const k = vs(E, this._currentQuery()), x = { targetEl: m, kind: A, offset: E.offset, limit: E.limit, queryGen: v, requestId: T };
    (A === "list" || A === "table") && (x.search = k.search);
    const D = () => this._currentRead(x), O = this;
    return Promise.resolve(b == null ? void 0 : b.ready).then(() => {
      if (!D()) return;
      const F = ws(b, I.connector);
      if (A === "table" || A === "list" || A === "chart") {
        if (F === "remote") {
          q(m, "ashlar-" + A + ":set-loading", { loading: !0, queryGen: x.queryGen }), D() && q(I.connectorEl, g(I.connectorEl) + ":request-query", { query: k, meta: x });
          return;
        }
        return F !== "store" ? q(m, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: x.queryGen }) : b.getAll(k).then((P) => O._deliverRows(x, P.data, (C == null ? void 0 : C.total) ?? P.total, (C == null ? void 0 : C.filtered) ?? P.filtered));
      }
      if (A === "options") {
        if (F === "remote") return q(I.connectorEl, g(I.connectorEl) + ":request-query", { query: {}, meta: x });
        if (F === "store") return b.getAll({}).then((P) => D() && q(m, "ashlar-options:set-data", { data: P.data }));
      }
      if (A === "stat") {
        let P = S == null ? void 0 : S.filters;
        if (!P) {
          const H = m.getAttribute("data-ashlar-stat-filter");
          if (H != null && H.includes(":")) {
            const U = H.split(":");
            P = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (F === "remote") return q(I.connectorEl, g(I.connectorEl) + ":request-query", { query: { filters: P }, meta: x });
        if (F === "store") return b.count(P).then((H) => D() && q(m, "ashlar-stat:set-count", { count: H }));
      }
    }).catch((F) => {
      D() && (h(x), O._reportError(A + "-query", F, { targetEl: m, kind: A }));
    });
  };
  function d(m) {
    const A = m._unsubs = [], S = (k, x, D) => {
      k.addEventListener(x, D), A.push(() => k.removeEventListener(x, D));
    };
    S(m.dom, "ashlar-data-store:request-remote-sync", (k) => {
      var D;
      m.refreshMapper();
      const x = m.findChildren();
      x.store && x.connector && q(x.connectorEl, g(x.connectorEl) + ":request-sync", { since: (D = k.detail) == null ? void 0 : D.since, meta: { op: "sync" } });
    });
    const C = (k) => typeof k == "string" || Number.isFinite(k), I = (k) => k && typeof k == "object" && !Array.isArray(k);
    S(m.dom, "ashlar-data-coordinator:request-create", ({ detail: k }) => {
      I(k == null ? void 0 : k.data) && m._fanOutCreate(m.findChildren(), k.data, k.action);
    }), S(m.dom, "ashlar-data-coordinator:request-update", ({ detail: k }) => {
      C(k == null ? void 0 : k.id) && I(k.data) && m._fanOutUpdate(m.findChildren(), k.id, k.data, k.expected_version, k.action);
    }), S(m.dom, "ashlar-data-coordinator:request-delete", ({ detail: k }) => {
      C(k == null ? void 0 : k.id) && m._fanOutDelete(m.findChildren(), k.id);
    }), S(m.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: k }) => {
      Array.isArray(k == null ? void 0 : k.ids) && k.ids.length && k.ids.every(C) && m._fanOutBulkDelete(m.findChildren(), k.ids);
    }), S(m.dom, "ashlar-api-queue:send", (k) => m._onQueueSend(k.detail || {})), S(m.dom, "ashlar-api-queue:failed", (k) => {
      var x;
      return m._reportError("queue-failed", ((x = k == null ? void 0 : k.detail) == null ? void 0 : x.error) || new Error("Queue failed"), (k == null ? void 0 : k.detail) || null);
    }), S(m.dom, "ashlar-data-store:initialized", (k) => {
      var D;
      const x = m.findChildren();
      x.store && !x.store.initializationError && x.connector && !m._noAutosync(x) && !x.store.isSyncing && (!((D = k.detail) != null && D.hasCache) || m._isStale(x)) && q(x.storeEl, "ashlar-data-store:request-force-sync");
    });
    const b = () => {
      const k = m.findChildren();
      k.store && !k.store.initializationError && k.connector && !m._noAutosync(k) && k.store.isInitialized && !k.store.isSyncing && q(k.storeEl, "ashlar-data-store:request-force-sync");
    };
    S(m.dom, "ashlar-websocket-connector:connected", b), S(document, "submit", (k) => m._onFormSubmit(k));
    const _ = (k, x, D) => {
      var O;
      m._owns(k.target.getAttribute(D)) && m._serveElement(k.target, x, x === "stat" ? { filters: ((O = k.detail) == null ? void 0 : O.filters) || null } : x === "options" ? null : ys(k.detail || {}), null);
    };
    S(document, "ashlar-table:request-data", (k) => _(k, "table", "data-ashlar-table-source")), S(document, "ashlar-list:request-data", (k) => _(k, "list", "data-ashlar-list-source")), S(document, "ashlar-chart:request-data", (k) => _(k, "chart", "data-ashlar-chart-source")), S(document, "ashlar-options:request-data", (k) => _(k, "options", "data-ashlar-options")), S(document, "ashlar-stat:request-count", (k) => _(k, "stat", "data-ashlar-stat"));
    const E = (k) => {
      m._mutationReceipts.resolve(k.detail), m._refreshAll(null, !1);
    }, v = (k) => {
      m._mutationReceipts.resolve(k.detail), m._deliverWrites();
    };
    S(m.dom, "ashlar-data-store:ready", E), S(m.dom, "ashlar-data-store:created", v), S(m.dom, "ashlar-data-store:updated", v), S(m.dom, "ashlar-data-store:deleted", v), S(m.dom, "ashlar-data-store:mutation-error", (k) => m._mutationReceipts.reject(k.detail)), S(m.dom, "ashlar-data-store:synced", (k) => {
      var x;
      (x = k.detail) != null && x.changed && m._refreshAll(k.detail.meta, !1);
    }), S(m.dom, "ashlar-search:change", (k) => {
      var D;
      k.preventDefault();
      const x = ((D = k.detail) == null ? void 0 : D.term) != null ? k.detail.term : "";
      x !== (m.dom.getAttribute(a) || "") && m.dom.setAttribute(a, x);
    }), S(m.dom, "ashlar-filter:change", (k) => {
      var U;
      k.preventDefault();
      const x = (U = k.detail) == null ? void 0 : U.key;
      if (!x) return;
      const D = (k.detail.values || []).slice(), O = m._currentQuery().filters, F = O[x];
      if (F ? F.length === D.length && F.every((K, V) => K === D[V]) : !D.length) return;
      D.length ? O[x] = D : delete O[x];
      const P = new URLSearchParams();
      Object.keys(O).forEach((K) => O[K].forEach((V) => P.append(K, V)));
      const H = P.toString();
      H ? m.dom.setAttribute(l, H) : m.dom.removeAttribute(l);
    }), S(m.dom, "ashlar-sort:change", (k) => {
      var P, H;
      k.preventDefault();
      const x = (P = k.detail) == null ? void 0 : P.field, D = (H = k.detail) == null ? void 0 : H.direction, O = x && D && D !== "none" ? { field: x, direction: D } : null, F = m._currentQuery().sort;
      !F && !O || F && O && F.field === O.field && F.direction === O.direction || (O ? (m.dom.setAttribute(c, O.field), m.dom.setAttribute(i, O.direction)) : (m.dom.removeAttribute(c), m.dom.removeAttribute(i)));
    });
    const y = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), T = m.findChildren().connectorEl;
    if (T) {
      const k = g(T);
      y.add(k), S(m.dom, k + ":connected", b);
    }
    const L = () => {
      const k = m.findChildren().store;
      (!k || k.initializationError) && m._refreshAll(null, !1);
    };
    y.forEach((k) => {
      S(m.dom, k + ":fetched", (x) => m._reconcileServerFetch(x.detail).catch((D) => {
        var F;
        const O = (F = x.detail) == null ? void 0 : F.meta;
        if (O != null && O.kind) {
          if (!m._currentRead(O)) return;
          h(O);
        }
        m._reportError("connector-fetch", D, O);
      })), S(m.dom, k + ":created", (x) => m._reconcileServerMutation("create", x.detail)), S(m.dom, k + ":updated", (x) => m._reconcileServerMutation("update", x.detail)), S(m.dom, k + ":deleted", (x) => m._reconcileServerMutation("ack", x.detail)), S(m.dom, k + ":bulk-deleted", (x) => m._reconcileServerMutation("ack", x.detail)), S(m.dom, k + ":created", L), S(m.dom, k + ":updated", L), S(m.dom, k + ":deleted", L), S(m.dom, k + ":bulk-deleted", L), S(m.dom, k + ":error", (x) => m._reconcileServerMutation("error", x.detail));
    });
  }
  f.prototype._onQueueSend = function(m) {
    this.refreshMapper();
    const A = this.findChildren();
    if (!A.connector || !A.queue) return;
    const S = m.meta || {}, C = g(A.connectorEl), I = m.idempotencyKey || m.entryId, b = {
      create: () => q(A.connectorEl, C + ":request-create", { data: m.payload, url: S.action || null, idempotencyKey: I, meta: { entryId: m.entryId, queued: !0, op: "create", tempId: S.tempId } }),
      update: () => q(A.connectorEl, C + ":request-update", { id: m.targetId, data: m.payload, expected_version: m.expectedVersion, url: S.action || null, idempotencyKey: I, meta: { entryId: m.entryId, queued: !0, op: "update", id: m.targetId } }),
      delete: () => q(A.connectorEl, C + ":request-delete", { id: m.targetId, idempotencyKey: I, meta: { entryId: m.entryId, queued: !0, op: "delete", id: m.targetId } }),
      "bulk-delete": () => {
        var _;
        return q(A.connectorEl, C + ":request-bulk-delete", { ids: ((_ = m.payload) == null ? void 0 : _.ids) || [], idempotencyKey: I, meta: { entryId: m.entryId, queued: !0, op: "bulk-delete", bulkKey: S.bulkKey } });
      }
    };
    b[m.op] && b[m.op]();
  }, f.prototype._onFormSubmit = function(m) {
    const A = m.target;
    if (m.defaultPrevented) return;
    const S = A.hasAttribute(n) ? A.getAttribute(n) : null;
    if (S === null || (S ? !this._owns(S) : A.closest("[" + t + "]") !== this.dom)) return;
    const C = fr(A);
    if (C !== "POST" && C !== "PUT" && C !== "PATCH") return;
    m.preventDefault();
    const I = mn(A);
    delete I._method, delete I._token;
    const b = I.id, _ = I.expected_version, E = A.getAttribute("action") || "", v = this.findChildren();
    delete I.id, delete I.expected_version, C === "POST" ? this._fanOutCreate(v, I, E) : this._fanOutUpdate(v, b, I, _, E);
  };
  function h({ targetEl: m, kind: A, offset: S, queryGen: C }) {
    A !== "table" && A !== "list" && A !== "chart" || (S != null && q(m, "ashlar-" + A + ":page-failed", { offset: S, queryGen: C }), q(m, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: C }));
  }
  f.prototype._reconcileServerFetch = async function(m) {
    if (!m) return;
    const A = m.meta || {}, S = this.findChildren(), C = m.data;
    if (A.kind && !this._currentRead(A)) return;
    this.refreshMapper();
    const I = Array.isArray(C) ? C : (C == null ? void 0 : C.data) || [];
    if (!Array.isArray(I)) return;
    const b = Array.isArray(C == null ? void 0 : C.deleted) ? C.deleted : [], _ = Array.isArray(C) ? Math.floor(Date.now() / 1e3) : (C == null ? void 0 : C.synced_at) ?? (C == null ? void 0 : C.since) ?? Math.floor(Date.now() / 1e3), E = I.map((x) => this.mapper.ingress(x)), v = !S.store || S.store.initializationError;
    if (v && !A.kind) return;
    if (!A.kind) return q(S.storeEl, "ashlar-data-store:request-apply-sync", {
      records: E,
      deletedIds: b,
      syncedAt: _,
      meta: { total: m.total, filtered: m.filtered }
    });
    const { targetEl: y, kind: T } = A;
    let L = E;
    v || q(S.storeEl, "ashlar-data-store:request-apply-query", {
      records: E,
      meta: { total: m.total },
      respondWith: (x) => {
        L = x;
      }
    });
    const k = await L;
    if (this._currentRead(A))
      if (T === "table" || T === "list" || T === "chart")
        this._deliverRows({ ...A, offset: m.offset ?? A.offset }, k, m.total ?? k.length, m.filtered ?? k.length);
      else if (T === "options") {
        const x = v ? k : (await S.store.getAll({})).data;
        this._currentRead(A) && q(y, "ashlar-options:set-data", { data: x });
      } else T === "stat" && q(y, "ashlar-stat:set-count", { count: m.filtered ?? m.total ?? E.length });
  }, f.prototype._reconcileServerMutation = function(m, A) {
    var I;
    if (!A) return;
    const S = this.findChildren(), C = A.meta || {};
    if (m === "create") {
      if (!A.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), C);
      const b = this.mapper.ingress(A.record);
      (S.storeEl ? this._requestStoreMutation(S, "update", { id: C.tempId, data: b }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:resolve-create", { entryId: C.entryId, oldKey: C.tempId, newId: b.id });
      }).catch((_) => this._reportError("create-reconcile", _, C));
    } else if (m === "update") {
      const b = A.record ? this.mapper.ingress(A.record) : null;
      (S.storeEl && b ? this._requestStoreMutation(S, "update", { id: C.id, data: b }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
      }).catch((_) => this._reportError("update-reconcile", _, C));
    } else if (m === "ack")
      C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
    else if (m === "error") {
      const b = A.status || ((I = A.error) == null ? void 0 : I.status) || 0;
      if (C.kind)
        return this._currentRead(C) ? (h(C), this._reportError("connector-error", A.error || A, C)) : void 0;
      C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:nack", { entryId: C.entryId, reason: b === 401 || b === 419 ? "auth" : b === 0 || b >= 500 ? "retry" : "drop" }), S.storeEl && (q(S.storeEl, "ashlar-data-store:request-sync-failed", { error: A.error || A, status: b }), C.queued || (C.op === "update" && C.snapshot ? q(S.storeEl, "ashlar-data-store:request-update", { id: C.id, data: C.snapshot }) : C.op === "create" && C.tempId ? q(S.storeEl, "ashlar-data-store:request-delete", { id: C.tempId }) : C.op === "delete" && C.snapshot && q(S.storeEl, "ashlar-data-store:request-create", { tempId: C.id, data: C.snapshot }))), this._reportError("connector-error", A.error || A, C);
    }
  }, f.prototype.destroy = function() {
    var m;
    if (this.dom[e]) {
      for (this._destroyed = !0; (m = this._unsubs) != null && m.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function w(m, A) {
    const S = m[e];
    if (S) {
      if (A === "data-ashlar-data-coordinator-mapper") S.refreshMapper();
      else if (A === a || A === l || A === c || A === i) {
        if (A === a) {
          const C = m.getAttribute(a) || "";
          m.hasAttribute("data-ashlar-search") && m.getAttribute("data-ashlar-search") !== C && m.setAttribute("data-ashlar-search", C);
        }
        S._queueQueryRefresh();
      }
    }
  }
  const p = z(t, e, f, "ashlar-data-coordinator", {
    attributes: s
  });
  p.init = p;
})();
const Es = "ashlar_api_queue", Ss = 2, et = "outbox", st = "_queue_meta";
function ct(t, e) {
  return t.error || new Error(e);
}
function Ht(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function or(t) {
  return "seq:" + t;
}
function ge(t) {
  return "paused:" + t;
}
function lr(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function Ts(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function ks(t, e, n, a) {
  const l = /* @__PURE__ */ new Map(), c = [], i = [];
  for (const s of t || [])
    l.has(s.chainKey) || l.set(s.chainKey, []), l.get(s.chainKey).push(s);
  return l.forEach((s, o) => {
    s.sort((u, g) => u.seq - g.seq);
    const r = s[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > a) {
        i.push({ chainKey: o, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > a) {
        i.push({ chainKey: o, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = a + n, r.updatedAt = a, c.push(r);
    }
  }), { entries: c, wakeups: i };
}
function Cs(t, e, n, a, l) {
  const c = [], i = [];
  for (const s of t || []) {
    if (s.entryId === e) {
      i.push(s.entryId);
      continue;
    }
    s.chainKey === n && (s.chainKey = a, s.targetId === n && (s.targetId = a), s.meta && s.meta.id === n && (s.meta.id = a), s.meta && typeof s.meta.action == "string" && (s.meta.action = Ts(s.meta.action, n, a)), s.updatedAt = l, c.push(s));
  }
  return { changed: c, deleted: i };
}
class Ls {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || Es, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, Ss);
      a.onupgradeneeded = (l) => {
        const c = l.target.result;
        let i;
        c.objectStoreNames.contains(et) ? i = l.target.transaction.objectStore(et) : i = c.createObjectStore(et, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), c.objectStoreNames.contains(st) || c.createObjectStore(st, { keyPath: "key" });
      }, a.onerror = () => n(ct(a, "Queue database open failed")), a.onsuccess = (l) => {
        this._db = l.target.result, this._db.onversionchange = () => this.close(), e(this._db);
      };
    }), this._ready);
  }
  close() {
    this._db && this._db.close(), this._db = null, this._ready = null;
  }
  deleteDatabase() {
    return this.close(), this.indexedDB ? new Promise((e, n) => {
      const a = this.indexedDB.deleteDatabase(this.dbName);
      a.onsuccess = () => e(), a.onerror = () => n(ct(a, "Queue database delete failed")), a.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((a, l) => {
      const i = n.transaction(et, "readonly").objectStore(et).index("by_scope_seq").getAll(Ht(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => l(ct(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((l, c) => {
      const i = a.transaction([st, et], "readwrite"), s = i.objectStore(st), o = i.objectStore(et), r = or(e);
      let u = null;
      const g = (d) => {
        const h = d + 1;
        u = {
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
        }, s.put({ key: r, value: h }), o.put(u);
      }, f = s.get(r);
      f.onerror = () => c(ct(f, "Queue sequence read failed")), f.onsuccess = () => {
        const d = f.result;
        if (d && typeof d.value == "number") {
          g(d.value);
          return;
        }
        const h = o.index("by_scope_seq").getAll(Ht(this.keyRange, e));
        h.onerror = () => c(ct(h, "Queue sequence migration failed")), h.onsuccess = () => {
          const w = (h.result || []).reduce((p, m) => Math.max(p, m.seq || 0), 0);
          g(w);
        };
      }, i.oncomplete = () => l(u), i.onerror = () => c(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => c(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((l) => l ? new Promise((c, i) => {
      const s = l.transaction(et, "readwrite"), o = s.objectStore(et), r = o.index("by_scope_seq").getAll(Ht(this.keyRange, e)), u = this.now();
      let g = { entries: [], wakeups: [] };
      r.onerror = () => i(ct(r, "Queue claim read failed")), r.onsuccess = () => {
        g = ks(r.result || [], n, a, u);
        for (const f of g.entries) o.put(f);
      }, s.oncomplete = () => c(g), s.onerror = () => i(s.error || new Error("Queue claim transaction failed")), s.onabort = () => i(s.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, l) => (l.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, l) {
    l = l || {};
    const c = l.maxAttempts || 8, i = l.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((s) => s ? new Promise((o, r) => {
      const u = s.transaction([et, st], "readwrite"), g = u.objectStore(et), f = u.objectStore(st), d = g.get(n);
      let h = null;
      d.onerror = () => r(ct(d, "Queue nack read failed")), d.onsuccess = () => {
        const w = d.result;
        if (!(!w || w.scope !== e)) {
          if (a === "drop") {
            g.delete(w.entryId), h = { status: "dropped", entry: w };
            return;
          }
          if (lr(w), w.updatedAt = this.now(), a === "auth") {
            w.status = "pending", g.put(w), f.put({ key: ge(e), value: "auth" }), h = { status: "auth", entry: w };
            return;
          }
          if (a === "retry") {
            if (w.attempts = (w.attempts || 0) + 1, w.attempts >= c) {
              w.status = "failed", w.nextAttemptAt = 0, g.put(w), h = { status: "failed", entry: w };
              return;
            }
            const p = i[Math.min(w.attempts - 1, i.length - 1)];
            w.status = "pending", w.nextAttemptAt = this.now() + p, g.put(w), h = { status: "retry", entry: w, delay: p };
          }
        }
      }, u.oncomplete = () => o(h), u.onerror = () => r(u.error || new Error("Queue nack transaction failed")), u.onabort = () => r(u.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, l) {
    return this._remapTransaction(e, n, a, l);
  }
  _remapTransaction(e, n, a, l) {
    return this.open().then((c) => c ? new Promise((i, s) => {
      const o = c.transaction(et, "readwrite"), r = o.objectStore(et), u = r.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let g = { changed: [], deleted: [] };
      u.onerror = () => s(ct(u, "Queue remap read failed")), u.onsuccess = () => {
        g = Cs(u.result || [], n, a, l, this.now());
        for (const f of g.deleted) r.delete(f);
        for (const f of g.changed) r.put(f);
      }, o.oncomplete = () => i(g.changed), o.onerror = () => s(o.error || new Error("Queue remap transaction failed")), o.onabort = () => s(o.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, l) => {
      const c = n.transaction(et, "readwrite"), i = c.objectStore(et), s = i.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let o = 0;
      s.onerror = () => l(ct(s, "Queue failed-entry read failed")), s.onsuccess = () => {
        for (const r of s.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), lr(r), i.put(r), o++);
      }, c.oncomplete = () => a(o), c.onerror = () => l(c.error || new Error("Queue failed-entry reset failed")), c.onabort = () => l(c.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, l) => {
      const i = n.transaction(st, "readonly").objectStore(st).get(ge(e));
      i.onsuccess = () => {
        const s = i.result ? i.result.value : !1;
        a(s || !1);
      }, i.onerror = () => l(ct(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((l, c) => {
          const i = a.transaction(st, "readwrite"), s = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(st).put({ key: ge(e), value: s }), i.oncomplete = () => l(), i.onerror = () => c(i.error || new Error("Queue pause-state write failed")), i.onabort = () => c(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, l) => {
          const c = n.transaction([et, st], "readwrite"), s = c.objectStore(et).index("by_scope_seq").openCursor(Ht(this.keyRange, e));
          s.onsuccess = (o) => {
            const r = o.target.result;
            r && (r.delete(), r.continue());
          }, s.onerror = () => l(ct(s, "Queue clear failed")), c.objectStore(st).delete(or(e)), c.objectStore(st).delete(ge(e)), c.oncomplete = () => a(), c.onerror = () => l(c.error || new Error("Queue clear transaction failed")), c.onabort = () => l(c.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((l) => l ? new Promise((c, i) => {
      const s = l.transaction(et, "readwrite"), o = s.objectStore(et), r = o.get(n);
      let u = null;
      r.onerror = () => i(ct(r, "Queue entry read failed")), r.onsuccess = () => {
        const g = r.result;
        !g || g.scope !== e || (u = a(g, o));
      }, s.oncomplete = () => c(u), s.onerror = () => i(s.error || new Error("Queue entry transaction failed")), s.onabort = () => i(s.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, l = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function c(r) {
    const u = r[e];
    u && u._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: c, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, s = new Ls({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: ht
  });
  function o(r) {
    this.dom = r, r[e] = this;
    const u = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (u ? u.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = ht(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const g = this;
    return s.open().then((f) => f ? s.getPaused(g.scope) : (j("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((f) => {
      if (g._paused = !!f, g._paused) {
        const d = typeof f == "string" ? f : "auth";
        q(g.dom, "ashlar-api-queue:paused", { reason: d, restored: !0 });
      }
      return g._emitPendingCount();
    }).then(() => g._drain()).catch((f) => {
      console.error("[ashlar-api-queue] Initialization failed:", f), q(g.dom, "ashlar-api-queue:error", { operation: "initialize", error: f });
    }), this;
  }
  o.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, o.prototype._emitPendingCount = function() {
    const r = this;
    return s.allForScope(r.scope).then((u) => (q(r.dom, "ashlar-api-queue:pending-count", { count: u.length, scope: r.scope }), u.length === 0 && q(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), u));
  }, o.prototype._clearTimer = function(r) {
    const u = this._timers.get(r);
    u && (clearTimeout(u), this._timers.delete(r));
  }, o.prototype._scheduleTimer = function(r, u) {
    const g = Math.max(0, u), f = this._timers.get(r);
    f && clearTimeout(f);
    const d = this, h = setTimeout(() => {
      d._timers.delete(r), d._drain();
    }, g);
    this._timers.set(r, h);
  }, o.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = s.claimReady(r.scope, r._workerId, l).then((u) => {
      for (const g of u.wakeups)
        r._scheduleTimer(g.chainKey, g.at - Date.now());
      for (const g of u.entries)
        r._clearTimer(g.chainKey), q(r.dom, "ashlar-api-queue:send", {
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
      console.error("[ashlar-api-queue] Drain failed:", u), q(r.dom, "ashlar-api-queue:error", { operation: "drain", error: u });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, o.prototype._onEnqueue = function(r) {
    const u = this;
    return s.enqueue(u.scope, r.detail || {}).then((g) => {
      if (g)
        return u._emitPendingCount().then((f) => (q(u.dom, "ashlar-api-queue:enqueued", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          count: f.length
        }), u._drain()));
    }).catch((g) => {
      q(u.dom, "ashlar-api-queue:error", { operation: "enqueue", error: g });
    });
  }, o.prototype._onAck = function(r) {
    const u = this, g = r.detail || {};
    return s.ack(u.scope, g.entryId).then(() => u._emitPendingCount()).then(() => u._drain()).catch((f) => {
      q(u.dom, "ashlar-api-queue:error", { operation: "ack", entryId: g.entryId, error: f });
    });
  }, o.prototype._onNack = function(r) {
    const u = this, g = r.detail || {};
    return s.nack(u.scope, g.entryId, g.reason, {
      maxAttempts: a,
      backoff: n
    }).then((f) => {
      if (f)
        return f.status === "failed" ? q(u.dom, "ashlar-api-queue:failed", {
          entryId: f.entry.entryId,
          chainKey: f.entry.chainKey,
          attempts: f.entry.attempts
        }) : f.status === "retry" ? u._scheduleTimer(f.entry.chainKey, f.delay) : f.status === "auth" && (u._paused = !0, q(u.dom, "ashlar-api-queue:paused", { reason: "auth" }), q(u.dom, "ashlar-api-queue:auth-required", {
          entryId: f.entry.entryId,
          chainKey: f.entry.chainKey
        })), u._emitPendingCount().then(() => {
          if (f.status === "dropped") return u._drain();
        });
    }).catch((f) => {
      q(u.dom, "ashlar-api-queue:error", { operation: "nack", entryId: g.entryId, error: f });
    });
  }, o.prototype._onRemap = function(r) {
    const u = this, g = r.detail || {};
    return s.remap(u.scope, g.oldKey, g.newId).catch((f) => {
      q(u.dom, "ashlar-api-queue:error", { operation: "remap", error: f });
    });
  }, o.prototype._onResolveCreate = function(r) {
    const u = this, g = r.detail || {};
    return s.resolveCreate(u.scope, g.entryId, g.oldKey, g.newId).then(() => u._emitPendingCount()).then(() => u._drain()).catch((f) => {
      q(u.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: g.entryId,
        error: f
      });
    });
  }, o.prototype._onResume = function() {
    const r = this;
    return s.setPaused(r.scope, !1).then(() => (r._paused = !1, q(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((u) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "resume", error: u });
    });
  }, o.prototype._onPause = function() {
    const r = this;
    return s.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, q(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((u) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "pause", error: u });
    });
  }, o.prototype._onDrain = function() {
    const r = this;
    return s.resetFailed(r.scope).then(() => {
      const u = r._drainPromise;
      return u ? u.then(() => r._drain()) : r._drain();
    }).catch((u) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: u });
    });
  }, o.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((u) => clearTimeout(u)), r._timers.clear(), s.clear(r.scope).then(() => {
      r._paused = !1, q(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), q(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((u) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "clear", error: u });
    });
  }, o.prototype._bindEvents = function() {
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
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((u) => clearTimeout(u)), r._timers.clear(), delete r.dom[e];
  }, z(t, e, o, "ashlar-api-queue", {
    attributes: i
  });
})();
function ba(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function zt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function xs(t, e, n) {
  const a = ba(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
}
function Is(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function qs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function Rs(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", l = e.yField || "value", c = e.includeZero !== !1, i = xs(e.padding, n.width, n.height), s = Array.isArray(t) ? t : [], o = [];
  for (let C = 0; C < s.length; C++) {
    const I = s[C] || {}, b = ba(I[l]);
    b !== null && o.push({
      record: I,
      sourceIndex: C,
      label: I[a] == null ? String(C + 1) : String(I[a]),
      value: b
    });
  }
  if (o.length === 0)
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
  let r = o[0].value, u = o[0].value;
  for (let C = 1; C < o.length; C++)
    o[C].value < r && (r = o[C].value), o[C].value > u && (u = o[C].value);
  let g = r, f = u;
  c && (g = Math.min(0, g), f = Math.max(0, f)), g === f && (f === 0 ? f = 1 : f > 0 ? g = 0 : f = 0);
  const d = Math.max(1, n.width - i * 2), h = Math.max(1, n.height - i * 2), w = f - g, p = n.y + n.height - i - (0 - g) / w * h, m = [];
  for (let C = 0; C < o.length; C++) {
    const I = o[C], b = o.length === 1 ? 0.5 : C / (o.length - 1), _ = n.x + i + b * d, E = n.y + n.height - i - (I.value - g) / w * h;
    m.push({
      record: I.record,
      sourceIndex: I.sourceIndex,
      label: I.label,
      value: I.value,
      x: _,
      y: E,
      pointString: zt(_) + "," + zt(E)
    });
  }
  const A = m.map((C) => C.pointString).join(" ");
  let S = "";
  if (m.length > 0) {
    const C = m[0], I = m[m.length - 1], b = zt(C.x) + "," + zt(p), _ = zt(I.x) + "," + zt(p);
    S = b + " " + A + " " + _;
  }
  return {
    points: m,
    linePoints: A,
    areaPoints: S,
    count: m.length,
    min: r,
    max: u,
    domainMin: g,
    domainMax: f,
    baselineY: p
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const u = r[e];
    u && u.requestData();
  }
  function l(r) {
    const u = r[e];
    u && u._render();
  }
  const c = {
    "data-ashlar-chart": { prop: "name", type: "string", read: Q, fallback: "", effect: l, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: l, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: l, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: l, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: l, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: l, description: "Forces Y axis scale to start at zero" }
  }, i = Y(c);
  function s(r, u) {
    r && (r.textContent = u);
  }
  function o(r) {
    this.dom = r, X(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const u = this;
    return this._onSetData = function(g) {
      const f = g.detail || {};
      u._data = Array.isArray(f.data) ? f.data : [], u.isLoaded = !0, u._setLoading(!1), u._render();
    }, this._onSetLoading = function(g) {
      u._setLoading(!!(g.detail && g.detail.loading));
    }, this._onRefresh = function() {
      u.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  o.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), u = r === null ? NaN : Number(r), g = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(u) && u >= 0 ? u : 16,
      type: g === "area" || g === "polygon" ? "area" : "line",
      viewBox: this.plot && Is(this.plot.getAttribute("viewBox")) || n
    };
  }, o.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, o.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const u = this.name + "-label", g = '[data-ashlar-template="' + u + '"]';
    if (!this.dom.querySelector(g) && !document.querySelector(g)) return;
    const f = rt(this.dom, u, "ashlar-chart");
    if (!f) return;
    const d = Z(this.dom);
    for (const h of r.points) {
      const w = f.cloneNode(!0);
      yn(w, {
        label: h.label,
        value: nt(h.value, d)
      }), this.labels.appendChild(w);
    }
  }, o.prototype._render = function() {
    const r = this._readOptions(), u = Rs(this._data, r);
    this.model = u, this.line && (this.line.setAttribute("points", u.linePoints), this.line.toggleAttribute("hidden", u.count === 0)), this.area && (this.area.setAttribute("points", u.areaPoints), this.area.toggleAttribute("hidden", u.count === 0 || r.type !== "area"));
    const g = u.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", g), this.empty && this.empty.toggleAttribute("hidden", !g);
    const f = Z(this.dom);
    s(this.minimum, nt(u.min, f)), s(this.maximum, nt(u.max, f)), s(this.count, nt(u.count, f)), this._renderLabels(u), q(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: u.count,
      min: u.min,
      max: u.max
    });
  }, o.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, q(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: qs(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, z(t, e, o, "ashlar-chart", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: Q, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: Q, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: Q, fallback: "name", description: "Field name used for option visible label text" }
  }, a = Y(n);
  function l(c) {
    this.dom = c, X(this, c, a);
    const i = this;
    return this._onSetData = function(s) {
      s.detail && i._rebuild(s.detail.data || []);
    }, c.addEventListener("ashlar-options:set-data", this._onSetData), q(c, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  l.prototype._rebuild = function(c) {
    const i = this.dom, s = this._valueField, o = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, u = i.querySelectorAll("option");
    for (let f = u.length - 1; f >= 0; f--)
      u[f].value !== "" && i.removeChild(u[f]);
    for (let f = 0; f < c.length; f++) {
      const d = c[f], h = document.createElement("option");
      h.value = String(d[s]), h.textContent = d[o] != null ? d[o] : "", i.appendChild(h);
    }
    const g = i.options;
    for (let f = 0; f < g.length; f++)
      if (g[f].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, z(t, e, l, "ashlar-options", {
    attributes: n
  });
})();
function Ds(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const l = {};
  return l[n] = [a], l;
}
function Os(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: Q, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: Q, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, a = Y(n);
  function l(c) {
    return this.dom = c, X(this, c, a), this._onSetCount = function(i) {
      c.textContent = Os(i.detail && i.detail.count), c.classList.remove("is-loading");
    }, c.addEventListener("ashlar-stat:set-count", this._onSetCount), q(c, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: Ds(this._filterRaw)
    }), this;
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, z(t, e, l, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set();
  let c = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), s = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), o = "ashlar_icon:", r = "ashlar_icon:v", u = "1";
  function g() {
    try {
      if (localStorage.getItem(r) !== u) {
        for (let A = localStorage.length - 1; A >= 0; A--) {
          const S = localStorage.key(A);
          S && S.indexOf(o) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, u);
      }
    } catch {
    }
  }
  g();
  function f() {
    return c || (c = document.getElementById(t), c || (c = document.createElementNS("http://www.w3.org/2000/svg", "svg"), c.id = t, c.setAttribute("hidden", ""), c.setAttribute("aria-hidden", "true"), c.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(c, document.body.firstChild))), c;
  }
  function d(A) {
    return A.indexOf(n) === 0 ? s + "/" + A.slice(n.length) + ".svg" : i + "/" + A.slice(e.length) + ".svg";
  }
  function h(A, S) {
    const C = S.match(/viewBox="([^"]+)"/), I = C ? C[1] : "0 0 24 24", b = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), _ = b ? b[1].trim() : "", E = S.match(/<svg([^>]*)>/i), v = E ? E[1] : "", y = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    y.id = A, y.setAttribute("viewBox", I), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(T) {
      const L = v.match(new RegExp(T + '="([^"]*)"'));
      L && y.setAttribute(T, L[1]);
    }), y.innerHTML = _, f().querySelector("defs").appendChild(y);
  }
  function w(A) {
    if (a.has(A) || l.has(A)) return;
    if (A.indexOf(n) === 0 && !s) {
      j("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", A);
      return;
    }
    const S = A.slice(1);
    try {
      const I = localStorage.getItem(o + S);
      if (I) {
        h(S, I), a.add(A);
        return;
      }
    } catch {
    }
    l.add(A);
    const C = d(A);
    fetch(C).then(function(I) {
      if (!I.ok) throw new Error(I.status);
      return I.text();
    }).then(function(I) {
      h(S, I), a.add(A), l.delete(A);
      try {
        localStorage.setItem(o + S, I);
      } catch {
      }
    }).catch(function(I) {
      console.error("[ashlar-icon] Fetch failed for:", S, I), l.delete(A);
    });
  }
  function p(A) {
    const S = 'use[href^="' + e + '"], use[href^="' + n + '"]', C = A.querySelectorAll ? A.querySelectorAll(S) : [];
    if (A.matches && A.matches(S)) {
      const I = A.getAttribute("href");
      I && w(I);
    }
    Array.prototype.forEach.call(C, function(I) {
      const b = I.getAttribute("href");
      b && w(b);
    });
  }
  function m() {
    p(document), mt(function() {
      De({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(A) {
          p(A);
        }
      }), $t(["href"], function(A) {
        if ((A.tagName ? A.tagName.toLowerCase() : "") === "use") {
          const C = A.getAttribute("href");
          C && (C.indexOf(e) === 0 || C.indexOf(n) === 0) && w(C);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", m) : m();
})();
const xn = /* @__PURE__ */ new Set([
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
function Ms(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let a = 0; a <= e.length; a++) n[a] = [a];
  for (let a = 0; a <= t.length; a++) n[0][a] = a;
  for (let a = 1; a <= e.length; a++)
    for (let l = 1; l <= t.length; l++)
      e.charAt(a - 1) === t.charAt(l - 1) ? n[a][l] = n[a - 1][l - 1] : n[a][l] = Math.min(
        n[a - 1][l - 1] + 1,
        n[a][l - 1] + 1,
        n[a - 1][l] + 1
      );
  return n[e.length][t.length];
}
function Ns(t, e = xn) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const l = Math.max(3, Math.floor(t.length * 0.4));
  for (const c of e) {
    if (Math.abs(t.length - c.length) > 3 || Math.abs(t.length - c.length) >= a) continue;
    const i = Ms(t, c);
    i < a && (a = i, n = c);
  }
  return a <= l ? n : null;
}
function ya(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Fs(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], l = [n, ...n.querySelectorAll("*")];
  for (let c = 0; c < l.length; c++) {
    const i = l[c];
    if (i.attributes)
      for (let s = 0; s < i.attributes.length; s++) {
        const o = i.attributes[s];
        if (o.name.startsWith("data-ashlar-") && o.name.endsWith("-for")) {
          const r = (o.value || "").trim();
          if (!r) {
            a.push({
              type: "id-empty",
              element: i,
              attribute: o.name,
              targetId: "",
              message: `[ashlar-debug] Empty ID reference in <${i.tagName.toLowerCase()} ${o.name}="">.`
            });
            continue;
          }
          e.getElementById(r) || e.querySelector("#" + ya(r)) || a.push({
            type: "id-unresolved",
            element: i,
            attribute: o.name,
            targetId: r,
            message: `[ashlar-debug] Unresolved ID reference: <${i.tagName.toLowerCase()} ${o.name}="${r}"> targets "#${r}", but no element with id="${r}" exists in the document.`
          });
        }
      }
  }
  return a;
}
function Ps(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], l = [n, ...n.querySelectorAll("*")];
  for (let c = 0; c < l.length; c++) {
    const i = l[c];
    if (i.attributes)
      for (let s = 0; s < i.attributes.length; s++) {
        const o = i.attributes[s];
        if (o.name.startsWith("data-ashlar-") && (o.name.endsWith("-source") || o.name.endsWith("-store")) && o.name !== "data-ashlar-data-store") {
          const u = (o.value || "").trim();
          if (!u) {
            a.push({
              type: "store-empty",
              element: i,
              attribute: o.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${i.tagName.toLowerCase()} ${o.name}="">.`
            });
            continue;
          }
          const g = ya(u), f = e.querySelector(`[data-ashlar-data-store="${g}"], [data-ashlar-store="${g}"]`), d = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(u);
          !f && !d && a.push({
            type: "store-unresolved",
            element: i,
            attribute: o.name,
            storeName: u,
            message: `[ashlar-debug] Unresolved store reference: <${i.tagName.toLowerCase()} ${o.name}="${u}"> targets store "${u}", but no [data-ashlar-data-store="${u}"] exists in the document.`
          });
        }
      }
  }
  return a;
}
function Bs(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const l = /* @__PURE__ */ new Map();
  for (let c = 0; c < a.length; c++) {
    const i = a[c], s = (i.getAttribute("data-ashlar-data-store") || "").trim();
    s && (l.has(s) || l.set(s, []), l.get(s).push(i));
  }
  for (const [c, i] of l.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: c,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${c}". Store names must be unique across the document.`
    });
  return n;
}
function Us(t = typeof document < "u" ? document : null, e = xn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], l = [n, ...n.querySelectorAll("*")];
  for (let c = 0; c < l.length; c++) {
    const i = l[c];
    if (i.attributes)
      for (let s = 0; s < i.attributes.length; s++) {
        const o = i.attributes[s];
        if (!o.name.startsWith("data-ashlar-") || e.has(o.name)) continue;
        const r = Ns(o.name, e);
        a.push({
          type: "attribute-unknown",
          element: i,
          attribute: o.name,
          suggestion: r,
          message: `[ashlar-debug] Unknown attribute "${o.name}" on <${i.tagName.toLowerCase()}>.${r ? ` Did you mean "${r}"?` : ""}`
        });
      }
  }
  return a;
}
function hn(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || xn, a = Fs(t), l = Ps(t), c = Bs(t), i = Us(t, n), s = [
    ...a,
    ...l,
    ...c,
    ...i
  ];
  if (!e.silent)
    for (let o = 0; o < s.length; o++)
      console.warn(s[o].message);
  return {
    idIssues: a,
    storeIssues: l,
    uniquenessIssues: c,
    spellingIssues: i,
    total: s.length
  };
}
let $e = null;
function _e(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !xe()) return;
  clearTimeout($e);
  const a = () => {
    $e = setTimeout(() => {
      $e = null;
      const l = hn(t);
      n && n(l);
    }, e);
  };
  if (kr() > 0) return dt(a);
  a();
}
function Hs(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Rt = [];
function zs() {
  Rt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Rt.push(document.body);
}
function wa(t) {
  if (t === window || t === document)
    return Rt.indexOf(document.body) !== -1;
  for (let e = 0; e < Rt.length; e++)
    if (Rt[e].contains(t)) return !0;
  return !1;
}
function Ks(t, e, n, a) {
  wa(n) && Hs(t, e, n, a);
}
function fn() {
  zs(), Ta(Rt.length > 0 ? Ks : null, Rt.length > 0 ? wa : null);
}
function cr() {
  fn();
}
function js() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, mt(function() {
    fn(), $t(["data-ashlar-debug"], fn);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  js();
  function a(c) {
    return this.dom = c, _e(c), cr(), this;
  }
  a.prototype.verify = function(c, i) {
    return hn(c || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], cr();
  };
  const l = z(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (c) => _e(c),
    onSubtreeChange: (c) => _e(c)
  });
  l.verify = function(c, i) {
    return hn(c || document, i);
  }, l.schedule = function(c, i, s) {
    return _e(c || document, i, s);
  };
})();
