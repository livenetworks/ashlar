function yr() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function Ie() {
  return yr() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function vt(t) {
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
  vt(n) && console.warn(t, ...e);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {});
function Pa(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function Ba(t) {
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
  const c = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(c), c;
}
function br(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, q(t.dom, e, a);
}
function jt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function gt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      gt(t, e);
    }), j("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function ft(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Ot(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function Ua(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function bn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function Ha(t, e) {
  return !t || !document.contains(t) || bn(t) || e && typeof t[e] != "function" ? !1 : ft(t);
}
const za = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), Ka = /^(?:https?|mailto|tel):/i, ja = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, Wa = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function De(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function Oe(t) {
  return !t || typeof t != "string" ? !1 : za.has(t.trim().toLowerCase());
}
function Ft(t, e) {
  if (t == null) return !0;
  const n = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!n || !Wa.test(n) || Ka.test(n)) return !0;
  const a = e ? String(e).trim().toLowerCase() : "";
  return !!((a === "src" || a === "poster") && ja.test(n));
}
function vr(t, e) {
  if (!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  if (!n) return !1;
  const a = n.trim();
  if (!a || !Ft(a, "href")) return !1;
  const c = e.getAttribute("target");
  if (c && c.trim().toLowerCase() !== "_self" || e.hasAttribute("download")) return !1;
  const d = a.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (/^(?:mailto|tel):/i.test(d) || a === "#" || a.startsWith("#")) return !1;
  const i = typeof window < "u" && window.location ? window.location : null;
  if (i && i.origin && i.origin !== "null")
    try {
      const o = new URL(a, i.href || i.origin);
      if (o.origin === "null" || o.protocol !== "http:" && o.protocol !== "https:" || o.origin !== i.origin) return !1;
    } catch {
      return !1;
    }
  else if (/^\/\//.test(d) || i && e.hostname && e.hostname !== i.hostname) return !1;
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
function Wt(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function wr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function vn(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, c = {}, d = t.elements, i = {};
  if (n)
    for (let o = 0; o < d.length; o++) {
      const s = d[o];
      s.name && s.type === "checkbox" && !s.disabled && (i[s.name] = (i[s.name] || 0) + 1);
    }
  for (let o = 0; o < d.length; o++) {
    const s = d[o];
    if (!(!s.name || s.disabled || s.type === "file" || s.type === "submit" || s.type === "button") && !(a && s.matches && s.matches(a)))
      if (s.type === "checkbox")
        n && i[s.name] === 1 ? c[s.name] = s.checked : (c[s.name] || (c[s.name] = []), s.checked && c[s.name].push(s.value));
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
function ve(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function wn(t, e) {
  const n = t.elements, a = [], c = {};
  for (let d = 0; d < n.length; d++) {
    const i = n[d];
    i.name && i.type === "checkbox" && (c[i.name] = (c[i.name] || 0) + 1);
  }
  for (let d = 0; d < n.length; d++) {
    const i = n[d];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const o = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!o || !(o in e)) continue;
    const s = e[o];
    if (i.type === "checkbox") {
      if (Array.isArray(s))
        i.checked = s.indexOf(i.value) !== -1;
      else if (c[i.name] > 1) {
        const r = String(s).split(",").map(function(l) {
          return l.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = ve(s);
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
function An(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(c) {
      a ? a.call(this, c, (d) => e.set.call(this, d)) : e.set.call(this, c);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = ve, window.Ashlar.populateForm = wn, window.Ashlar.serializeForm = vn, window.Ashlar.resolveFormMethod = wr);
function Tt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Yt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function Ar(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const Er = {};
function Va(t, e) {
  Er[t] = e;
}
function Ga(t) {
  return Er[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = Va, window.Ashlar.getDataMapper = Ga);
function Z(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function $t() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, gt(function() {
    new MutationObserver(function() {
      q(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const Sr = {};
function Tr(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  Sr[n] = e;
}
function Rt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return Sr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = Tr, window.Ashlar.getLocaleFallback = Rt, window.Ashlar.ensureLocaleObserver = $t);
function $a(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const o = t[i];
    let s = 0, r = a.length;
    for (; s < r; ) {
      const l = s + r >> 1;
      t[a[l]] < o ? s = l + 1 : r = l;
    }
    n[i] = s > 0 ? a[s - 1] : -1, a[s] = i;
  }
  const c = new Array(a.length);
  let d = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    c[i] = t[d], d = n[d];
  return c;
}
function Qa(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function yt(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const c = /* @__PURE__ */ new Map();
  for (let u = 0; u < e.length; u++) c.set(e[u], u);
  const d = [];
  let i = !0, o = !1;
  for (let u = t.firstChild; u; u = u.nextSibling) {
    const h = c.get(u);
    if (h === void 0) {
      o = !0;
      continue;
    }
    d.length && h < d[d.length - 1] && (i = !1), d.push(h);
  }
  if (o)
    if (!d.length)
      t.textContent = "";
    else
      for (let u = t.firstChild; u; ) {
        const h = u.nextSibling;
        c.has(u) || t.removeChild(u), u = h;
      }
  const s = new Uint8Array(e.length), r = i ? d : $a(d);
  for (let u = 0; u < r.length; u++) s[r[u]] = 1;
  let l = null, f = null, g = null;
  for (let u = e.length - 1; u >= 0; u--) {
    const h = e[u];
    if (h.parentNode !== t) {
      f || (f = document.createDocumentFragment()), f.insertBefore(h, f.firstChild), g = h;
      continue;
    }
    f && (t.insertBefore(f, l), f = null, l = g), !s[u] && h.nextSibling !== l && Qa(t, h, l), l = h;
  }
  f && t.insertBefore(f, l);
}
const Pn = {}, he = /* @__PURE__ */ new Map();
function we(t, e) {
  let n = he.has(t) ? he.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? he.set(t, new WeakRef(n)) : he.delete(t)), n ? n.content.cloneNode(!0) : (j("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function rt(t, e, n) {
  if (t) {
    const a = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (a) return a.content.cloneNode(!0);
  }
  return we(e, n);
}
const En = "[data-ashlar-fillable], [data-ashlar-render-key]";
function Zt(t, e) {
  const n = e.parentElement, a = n ? n.closest(En) : null;
  return a !== null && a !== t && t.contains(a);
}
function kr(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function it(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(En) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let o = 0; o < a.length; o++) {
    const s = a[o], r = e[s.getAttribute("data-ashlar-field")];
    r === void 0 || n && Zt(t, s) || kr(s, r);
  }
  const c = t.querySelectorAll("[data-ashlar-attr]");
  for (let o = 0; o < c.length; o++) {
    const s = c[o];
    if (n && Zt(t, s)) continue;
    const r = s.getAttribute("data-ashlar-attr").split(",");
    for (let l = 0; l < r.length; l++) {
      const f = r[l].trim().split(":");
      if (f.length !== 2) continue;
      const g = f[0].trim();
      if (De(g)) {
        j('[ashlar-core] Refusing to bind unsafe attribute "' + g + '" in data-ashlar-attr', s);
        continue;
      }
      const u = e[f[1].trim()];
      if (u !== void 0)
        if (u === null)
          s.hasAttribute(g) && s.removeAttribute(g), g === "value" && "value" in s && s.value !== "" && (s.value = "");
        else {
          const h = String(u);
          if (Oe(g) && !Ft(h, g)) {
            j('[ashlar-core] Refusing unsafe URL for "' + g + '" in fill()', s), s.hasAttribute(g) && s.removeAttribute(g);
            continue;
          }
          s.getAttribute(g) !== h && (s.setAttribute(g, h), g === "value" && "value" in s && (s.value = h));
        }
    }
  }
  const d = t.querySelectorAll("[data-ashlar-show]");
  for (let o = 0; o < d.length; o++) {
    const s = d[o], r = s.getAttribute("data-ashlar-show");
    r in e && !(n && Zt(t, s)) && s.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let o = 0; o < i.length; o++) {
    const s = i[o];
    if (n && Zt(t, s)) continue;
    const r = s.getAttribute("data-ashlar-class").split(",");
    for (let l = 0; l < r.length; l++) {
      const f = r[l].trim().split(":");
      if (f.length !== 2) continue;
      const g = f[0].trim(), u = f[1].trim();
      u in e && s.classList.toggle(g, !!e[u]);
    }
  }
  return t;
}
function Xa(t, e) {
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
      const e = t.target, n = e.querySelector(En) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let c = 0; c < a.length; c++)
        n && Zt(e, a[c]) || kr(a[c], null);
    }
})));
function Sn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    d.textContent.indexOf("{{") !== -1 && (d.textContent = d.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, o) {
        return e[o] != null ? e[o] : "";
      }
    ));
  }
  const a = function(d, i) {
    return e[i] != null ? e[i] : "";
  }, c = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && c.push(t);
  for (let d = 0; d < c.length; d++) {
    const i = c[d], o = Array.from(i.attributes);
    for (let s = 0; s < o.length; s++) {
      const r = o[s];
      if (r.value.indexOf("{{") !== -1) {
        if (De(r.name)) {
          j('[ashlar-core] Refusing to interpolate unsafe attribute "' + r.name + '" in fillTemplate()', i);
          continue;
        }
        const l = r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a);
        if (Oe(r.name) && !Ft(l, r.name)) {
          j('[ashlar-core] Refusing unsafe URL for "' + r.name + '" in fillTemplate()', i), i.removeAttribute(r.name);
          continue;
        }
        i.setAttribute(r.name, l);
      }
    }
  }
  return t;
}
const Ya = /\{\{\s*(\w+)\s*\}\}/g;
function Bn(t, e) {
  return t.replace(Ya, function(n, a) {
    const c = e[a];
    return c ?? "";
  });
}
function Cr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    if (d.nodeValue.indexOf("{{") === -1) continue;
    const i = d.parentNode;
    e.push({ node: d, el: i.childNodes.length === 1 ? i : null, raw: d.nodeValue, last: d.nodeValue });
  }
  const a = [], c = Array.from(t.querySelectorAll("*"));
  c.push(t);
  for (let d = 0; d < c.length; d++) {
    const i = c[d].attributes;
    for (let o = 0; o < i.length; o++)
      if (i[o].value.indexOf("{{") !== -1) {
        if (De(i[o].name)) {
          j('[ashlar-core] Refusing to compile unsafe attribute "' + i[o].name + '" in compileTokens()', c[d]);
          continue;
        }
        a.push({ el: c[d], name: i[o].name, raw: i[o].value, last: i[o].value });
      }
  }
  return { texts: e, attrs: a };
}
function Ze(t, e) {
  const n = t.texts;
  for (let c = 0; c < n.length; c++) {
    const d = n[c], i = Bn(d.raw, e);
    i !== d.last && (d.last = i, d.el ? d.el.textContent = i : d.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let c = 0; c < a.length; c++) {
    const d = a[c], i = Bn(d.raw, e);
    if (Oe(d.name) && !Ft(i, d.name)) {
      d.last !== Pn && j('[ashlar-core] Refusing unsafe URL for "' + d.name + '" in applyTokens()', d.el), d.last = Pn, d.el.hasAttribute(d.name) && d.el.removeAttribute(d.name);
      continue;
    }
    i !== d.last && (d.last = i, d.el.setAttribute(d.name, i), d.name === "value" && "value" in d.el && (d.el.value = i));
  }
}
function Ae(t, e, n, a, c) {
  const d = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const r = n[s];
    r !== null && (d.has(r) ? i.add(r) : d.add(r));
  }
  if (!i.size || !vt(a)) return;
  const o = c ? c + ' "' + e + '"' : '"' + e + '"';
  j(
    "[" + (t || "ashlar-core") + "] " + o + ": duplicate keys " + Array.from(i).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    a
  );
}
const Un = "data-ashlar-render-key", Hn = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function zn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const c = t.slice(n, a), d = e.toLowerCase();
  Hn.lastIndex = 0;
  let i;
  for (; (i = Hn.exec(c)) !== null; )
    if (i[1].toLowerCase() === d) {
      const o = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return o !== "" ? o : null;
    }
  return null;
}
function Ee(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && zn(t.html, e) || zn(t.html, "id") : null : null;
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
function Ja(t, e, n, a, c, d) {
  const i = Vt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const l = r.nodeType === 1 ? r.getAttribute(Un) : null;
    l !== null && i.add(l, r);
  }
  const o = [], s = [];
  for (let r = 0; r < e.length; r++) {
    const l = e[r], f = String(a(l));
    o.push(f);
    let g = i.take(f);
    if (!g) {
      const u = we(n, d);
      if (!u || (Sn(u, l), g = u.firstElementChild, !g)) continue;
      g.setAttribute(Un, f);
    }
    c(g, l, r), s.push(g);
  }
  yt(t, s), Ae(d || "ashlar-core", n, o, t, "renderList");
}
function Tn(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let c = 0; c < a.length; c++)
    n[a[c].getAttribute(e)] = a[c].textContent, a[c].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = Sn, window.Ashlar.fill = it, window.Ashlar.ashlarFill = Xa, window.Ashlar.renderList = Ja);
function Q(t, e, n) {
  const a = t.getAttribute(e);
  return a === null ? n : a;
}
function Gt(t, e, n) {
  const a = parseInt(t.getAttribute(e), 10);
  return isNaN(a) ? n : a;
}
function Ct(t, e, n = !1) {
  const a = t.getAttribute(e);
  if (a === null) return !!n;
  const c = a.trim().toLowerCase();
  return !(c === "false" || c === "0");
}
function kn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const ze = /* @__PURE__ */ new Map();
function Lr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (ze.has(n)) return ze.get(n);
  const a = new Set(t || []), c = function(d, i) {
    const o = d.getAttribute(i);
    return o !== null && a.has(o) ? o : e;
  };
  return ze.set(n, c), c;
}
function xr(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function Cn(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function Rr(t, e, n, a, c) {
  if (!t || e === null) return !0;
  const d = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const o = (s) => {
    c ? j(s, c) : j(s);
  };
  if (i === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (o(`[${d}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (o(`[${d}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return o(`[${d}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (o(`[${d}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (o(`[${d}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (o(`[${d}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return o(`[${d}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function X(t, e, n) {
  for (const a in n) {
    const [c, d, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return c(e, d, i);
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
    let c = a.read;
    if (!c && a.type)
      switch (a.type) {
        case "enum":
          c = Lr(a.values, a.fallback);
          break;
        case "integer":
          c = Gt;
          break;
        case "float":
          c = xr;
          break;
        case "boolean":
          c = Ct;
          break;
        case "list":
          c = kn;
          break;
        case "json":
          c = Cn;
          break;
        case "string":
        default:
          c = Q;
          break;
      }
    c || (c = Q), e[a.prop] = [c, n, a.fallback];
  }
  return e;
}
function Za(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
  }
  return Object.keys(e).length ? e : null;
}
function ti(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = X, window.Ashlar.attrSpec = Y, window.Ashlar.attrStr = Q, window.Ashlar.attrInt = Gt, window.Ashlar.attrBool = Ct, window.Ashlar.attrList = kn, window.Ashlar.attrEnum = Lr, window.Ashlar.attrFloat = xr, window.Ashlar.attrJson = Cn);
const Ke = 100, tn = /* @__PURE__ */ new Map();
let en = !1;
function ei() {
  tn.clear(), en = !1;
}
function qr() {
  return yr() ? {} : null;
}
function Ir(t, e, n, a) {
  let c = tn.get(e);
  c || tn.set(e, c = /* @__PURE__ */ new Map());
  let d = c.get(n);
  d || c.set(n, d = { count: 0, round: null }), d.round !== t && (d.round = t, en || (en = !0, setTimeout(ei, 0)), ++d.count === Ke && j(
    n ? "[ashlar-core] " + a + ': the effect for "' + n + '" ran ' + Ke + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + Ke + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Se(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function Dr(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const d = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(d) && Se(t, i), t.querySelectorAll) {
    const o = t.querySelectorAll(d);
    for (let s = 0; s < o.length; s++)
      Se(o[s], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function ni() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function je() {
  if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1), window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue)) {
    const t = window.Ashlar._bootQueue;
    window.Ashlar._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function Or() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function dt(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function Me() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function Mr(t) {
  const e = Me(), n = t.observed || [];
  for (let a = 0; a < n.length; a++) {
    const c = n[a];
    e.byAttr.has(c) || e.byAttr.set(c, []), e.byAttr.get(c).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const c = e.byDeclaredAttr.get(a);
      c.some((d) => d.componentTag === t.componentTag) || c.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = ti(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const c of a)
        e.byReactive.has(c) || e.byReactive.set(c, []), e.byReactive.get(c).push(t);
  }
  t.persist && e.persist.push(t), Ln();
}
function Nr() {
  if (Ie()) return null;
  const t = Me();
  if (t.reactiveWildcard.length > 0) return null;
  const e = /* @__PURE__ */ new Set();
  for (const n of t.byAttr.keys()) e.add(n);
  for (const n of t.byReactive.keys()) e.add(n);
  if (t.byDeclaredAttr)
    for (const n of t.byDeclaredAttr.keys()) e.add(n);
  return e.size || e.add("data-ashlar-debug"), Array.from(e);
}
function Fr(t) {
  const e = qr();
  for (let n = 0; n < t.length; n++)
    try {
      ai(t[n], e);
    } catch (a) {
      console.error("[ashlar-core] mutation handler failed", t[n].target, a);
    }
}
function ri() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const n = Nr(), a = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  n && (a.attributeFilter = n), t.observe(document.body, a), e.length && Fr(e);
}
function Ln() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(ri));
}
function Kn(t, e, n, a, c) {
  for (let d = 0; d < t.length; d++) {
    const i = t[d];
    if (!e[i.attribute]) continue;
    const s = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    s && (c && Ir(c, e, n, i.componentTag), s(e, n, a));
  }
}
function ai(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, c = Me(), d = c.byAttr.get(n), i = n.indexOf("data-") === 0 ? c.byReactive.get(n) : void 0, o = !!(c.byDeclaredAttr && c.byDeclaredAttr.has(n));
  if (!a && !d && !i && !(o && vt(t.target)))
    return;
  const s = t.target;
  if (t.oldValue === s.getAttribute(n)) return;
  if (o && vt(s)) {
    const l = c.byDeclaredAttr.get(n), f = s.getAttribute(n);
    for (let g = 0; g < l.length; g++)
      Rr(l[g].spec, f, n, l[g].componentTag, s);
  }
  if (window.Ashlar._debugSink && (a || d || i) && window.Ashlar._debugSink("attr", n, s, { oldValue: t.oldValue, newValue: s.getAttribute(n) }), i && Kn(i, s, n, t.oldValue, e), a && c.reactiveWildcard.length && Kn(c.reactiveWildcard, s, n, t.oldValue, e), !d) return;
  const r = d.length > 1 ? d.slice() : d;
  for (let l = 0; l < r.length; l++) {
    const f = r[l];
    if (!f._ashlarDisposed) {
      if (f.handler) {
        f.handler(s, n, t.oldValue);
        continue;
      }
      f.onAttributeChange && s[f.attribute] ? f.onAttributeChange(s, n) : (Dr(s, f.selector, f.attribute, f.ComponentFn), f.onInit && f.onInit(s));
    }
  }
}
function Pr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = Ln, gt(function() {
    const t = new MutationObserver(Fr);
    window.Ashlar._attrObserver = t;
    const e = Nr(), n = {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    };
    e && (n.attributeFilter = e), t.observe(document.body, n);
  }, "ashlar-core"));
}
function Te() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function ke() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function jn(t, e) {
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
function Br(t) {
  const e = Te();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const i = n.nodeType === 1 ? n : n.parentElement;
    if (i && (i.isContentEditable || i.closest && i.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = e.slice(), c = ke(), d = c.length ? c.slice() : c;
  if (t.target && d.length)
    for (let i = 0; i < d.length; i++) {
      const o = d[i];
      if (o._ashlarDisposed) continue;
      const s = o.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(s) ? t.target : t.target.closest ? t.target.closest(s) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(s) : null;
      r && o.onSubtreeChange(r, t);
    }
  for (let i = 0; i < t.addedNodes.length; i++) {
    const o = t.addedNodes[i];
    if (o.nodeType !== 1) continue;
    const s = !!(o.firstElementChild || o.children && o.children.length);
    for (let r = 0; r < a.length; r++) {
      const l = a[r];
      if (l._ashlarDisposed) continue;
      const f = l.query;
      if (f && (o.matches && o.matches(f) && (l.ComponentFn && Se(o, l), l.onInit && l.onInit(o)), s && o.querySelectorAll)) {
        const g = o.querySelectorAll(f);
        for (let u = 0; u < g.length; u++)
          l.ComponentFn && Se(g[u], l), l.onInit && l.onInit(g[u]);
      }
    }
  }
  for (let i = 0; i < t.removedNodes.length; i++) {
    const o = t.removedNodes[i];
    if (o.nodeType !== 1 || document.contains(o)) continue;
    const s = !!(o.firstElementChild || o.children && o.children.length);
    for (let r = 0; r < a.length; r++) {
      const l = a[r];
      if (l._ashlarDisposed) continue;
      const f = l.query;
      if (f && (o.matches && o.matches(f) && jn(o, l), s && o.querySelectorAll)) {
        const g = o.querySelectorAll(f);
        for (let u = 0; u < g.length; u++) jn(g[u], l);
      }
    }
  }
}
function nn() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, gt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            Br(a);
          } catch (c) {
            console.error("[ashlar-core] lifecycle handler failed", a.target, c);
          }
      }
    });
    window.Ashlar._lifecycleObserver = t, t.observe(document.body, {
      childList: !0,
      subtree: !0
    });
  }, "ashlar-core"));
}
function Ur(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const c = n[a];
    if (c.type === "childList")
      try {
        Br(c);
      } catch (d) {
        console.error("[ashlar-core] lifecycle handler failed", c.target, d);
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
  const n = t ? Array.from(t) : [], a = { observed: n, handler: e };
  Mr(a), Pr();
  let c = !1;
  return function() {
    if (c) return;
    c = !0, a._ashlarDisposed = !0;
    const i = Me();
    for (let o = 0; o < n.length; o++) {
      const s = n[o], r = i.byAttr.get(s);
      if (r) {
        const l = r.indexOf(a);
        l !== -1 && r.splice(l, 1), r.length || i.byAttr.delete(s);
      }
    }
    Ln();
  };
}
function ii() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || /* @__PURE__ */ new WeakMap();
}
function Ne(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = Te(), n = ii();
  if (e.indexOf(t) !== -1 && n.has(t))
    return nn(), n.get(t);
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && ke().push(t)), nn();
  let a = !1;
  function c() {
    if (a) return;
    a = !0, n.get(t) === c && n.delete(t), t._ashlarDisposed = !0;
    const d = Te(), i = d.indexOf(t);
    i !== -1 && d.splice(i, 1);
    const o = ke(), s = o.indexOf(t);
    s !== -1 && o.splice(s, 1);
  }
  return n.set(t, c), c;
}
function z(t, e, n, a, c = {}) {
  const d = c.extraAttributes || [], i = c.onAttributeChange || null, o = c.onSubtreeChange || null, s = c.onInit || null, r = c.onAttrChange || null, l = c.effects || null, f = c.attributes || null, g = f ? Za(f) : l, u = f ? new Set(Object.keys(f)) : null, h = c.persist || null;
  function v(R) {
    const y = R || document.body;
    if (Dr(y, t, e, n), f && Ie())
      for (const _ in f) {
        const E = f[_], w = Array.from(y.querySelectorAll("[" + _ + "]"));
        y.matches && y.matches("[" + _ + "]") && w.push(y);
        for (let b = 0; b < w.length; b++) {
          const T = w[b];
          vt(T) && Rr(E, T.getAttribute(_), _, a, T);
        }
      }
    s && s(y);
  }
  const m = [];
  if (t.indexOf("[") !== -1) {
    const R = /\[([\w-]+)/g;
    let y;
    for (; (y = R.exec(t)) !== null; )
      m.push(y[1]);
  } else
    m.push(t);
  Mr({
    selector: t,
    attribute: e,
    componentTag: a,
    attributes: f,
    ComponentFn: n,
    onInit: s,
    observed: m.concat(d),
    onAttributeChange: i,
    onAttrChange: r,
    effects: g,
    declared: u,
    persist: h
  }), Pr();
  const p = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, A = c.subtreeQuery || (p ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: o,
    query: A
  };
  Te().push(S), o && A && ke().push(S), nn(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = v, window.Ashlar.registerComponent = z, window.Ashlar.observeLifecycle = Ne, window.Ashlar.observeAttributes = Qt, window.Ashlar.withoutLifecycle = Ur);
  function C() {
    Or() > 0 ? dt(function() {
      v(document.body);
    }) : v(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", C) : C(), v;
}
function Fe(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    if (!(a === "" || a == null) && (e = !0, !Number.isFinite(Number(a))))
      return "string";
  }
  return e ? "number" : "string";
}
function Pe(t, e, n, a) {
  if (n === "number") {
    const i = parseFloat(t), o = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(o) ? 0 : o);
  }
  const c = t != null ? String(t) : "", d = e != null ? String(e) : "";
  return a ? a.compare(c, d) : c < d ? -1 : c > d ? 1 : 0;
}
function Mt(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const c = qr();
      c && Ir(c, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Mt);
function Hr(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, c = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const d = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let l = 0, f = 0, g = t.queryGen ?? 0, u = { sort: null, filters: {}, search: "" }, h = null, v = 0, m = 0, p = 0, A = !1;
  function S(E) {
    s.set(E, ++v);
  }
  function C() {
    const E = Math.min(m, l), w = Math.min(p, l);
    if (w <= E) return [E, E];
    const b = Math.min(a, Math.floor(Math.max(0, e - (w - E)) / 2)), T = Math.max(0, E - b), L = Math.min(l, w + b);
    return [T, L];
  }
  function R() {
    return !!(u && (u.search || u.filters && Object.keys(u.filters).length));
  }
  function y() {
    const [E, w] = p > m ? C() : [0, Math.min(e, l)], b = Math.max(e, w - E);
    if (o.size <= b) return;
    const T = Array.from(o.keys()).sort(function(k, x) {
      const D = k >= E && k < w, O = x >= E && x < w;
      return D !== O ? D ? 1 : -1 : (s.get(k) || 0) - (s.get(x) || 0);
    });
    let L = 0;
    for (; o.size > b && L < T.length; )
      o.delete(T[L]), s.delete(T[L]), L++;
  }
  function _(E, w) {
    r.add(E), d(u, E, w);
  }
  return {
    get: function(E) {
      return o.get(E);
    },
    has: function(E) {
      return o.has(E);
    },
    peek: function() {
      return o.size ? o.values().next().value : void 0;
    },
    get logicalTotal() {
      return l;
    },
    get grandTotal() {
      return f;
    },
    get queryGen() {
      return g;
    },
    get size() {
      return o.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, w) {
      clearTimeout(h), m = E, p = w;
      for (let D = E; D < w; D++)
        o.has(D) && S(D);
      if (y(), l <= 0) return;
      const [b, T] = C();
      if (T <= b) return;
      const L = Math.floor(b / n), k = Math.floor(Math.max(0, T - 1) / n);
      let x = -1;
      for (let D = L; D <= k; D++) {
        const O = D * n, F = Math.min(n, l - O);
        let P = !1;
        const H = Math.max(O, b), U = Math.min(O + F, T);
        for (let K = H; K < U; K++)
          if (!o.has(K)) {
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
      }, c));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== g) return !1;
      const w = E.offset || 0, b = E.data || [];
      let T = 0;
      for (let L = 0; L < b.length; L++)
        b[L] != null && T++;
      if (T === 0 && E.filtered > 0)
        return r.delete(w), !1;
      A && (o.clear(), s.clear(), A = !1), f = E.total != null ? E.total : f, l = E.filtered != null ? E.filtered : E.data ? E.data.length : l;
      for (let L = 0; L < b.length; L++)
        b[L] != null && (o.set(w + L, b[L]), S(w + L));
      return r.delete(w), y(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (u = E), _(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(E) {
      g++, r.clear(), clearTimeout(h), E && (u = E), A = !0, _(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      g++, r.clear(), clearTimeout(h), A = !0;
      const E = Math.max(0, Math.floor(m / n) * n);
      _(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      g++, clearTimeout(h), o.clear(), s.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let w = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const b = E.windowSize < e;
        e = E.windowSize, b && y(), w = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (a = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (c = E.fetchDebounce), this.ensure(m, p), w && i();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (f = E, R() || (l = E), i());
    }
  };
}
const Ce = 200, zr = 15;
function rn(t, e, n, a, c = zr, d = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / d), o = Math.min(i, Math.floor(Math.max(0, t) / n)), s = Math.max(0, o - c), r = Math.min(i, s + Math.ceil(e / n) + 2 * c);
  return {
    start: s * d,
    end: Math.min(a, r * d),
    topPadding: s * n,
    bottomPadding: (i - r) * n
  };
}
function Kr(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const a = getComputedStyle(n);
    if ((a.overflowY === "auto" || a.overflowY === "scroll") && e.push(n), a.position === "fixed") break;
  }
  return e;
}
function Le(t, e) {
  const n = Kr(t).concat(document.scrollingElement), a = n.map(function(c) {
    return c.scrollTop;
  });
  e(), n.forEach(function(c, d) {
    c.scrollTo({ top: a[d], behavior: "instant" });
  });
}
function jr({ host: t, body: e, from: n = e, onFrame: a, onResize: c }) {
  let d = [], i = [], o = t.offsetWidth, s = !1, r = null;
  const l = new ResizeObserver(f);
  function f() {
    r === null && (r = requestAnimationFrame(u));
  }
  function g() {
    s = !0, f();
  }
  function u() {
    r = null;
    const m = o;
    o = t.offsetWidth, o && ((s || o !== m) && (s = !1, v(), h(), c()), a());
  }
  function h() {
    d = Kr(n), d.concat(window).forEach(function(m) {
      m.addEventListener("scroll", f, { passive: !0 });
    }), d.concat(t).forEach(function(m) {
      l.observe(m);
    }), i = d.filter(function(m) {
      return m !== t && t.contains(m);
    }).concat(t).map(function(m) {
      return { el: m, value: m.style.overflowAnchor };
    }), i.forEach(function(m) {
      m.el.style.overflowAnchor = "none";
    });
  }
  function v() {
    d.concat(window).forEach(function(m) {
      m.removeEventListener("scroll", f);
    }), l.disconnect(), i.forEach(function(m) {
      m.el.style.overflowAnchor = m.value;
    });
  }
  return h(), window.addEventListener("resize", g, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const m = d.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      m.push({ top: 0, height: window.innerHeight });
      const p = m.reduce(function(S, C) {
        const R = Math.min(S.height, C.height), y = S.top + S.height - R;
        return { top: Math.max(S.top, Math.min(C.top, y)), height: R };
      }), A = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: p.top - A, height: p.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(m) {
      (d.find(function(A) {
        return A.scrollHeight > A.clientHeight;
      }) || window).scrollBy({ top: m, behavior: "instant" });
    },
    destroy: function() {
      v(), window.removeEventListener("resize", g), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Wr(t) {
  return (t || "").replace(/^#/, "");
}
function qt(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = Wr(e);
  if (!a) return n;
  const c = a.split("&");
  for (let d = 0; d < c.length; d++) {
    const i = c[d];
    if (!i) continue;
    const o = i.indexOf(":"), s = o > -1 ? i.slice(0, o) : i, r = o > -1 ? i.slice(o + 1) : "";
    if (s)
      try {
        n[s] = decodeURIComponent(r);
      } catch {
        n[s] = r;
      }
  }
  return n;
}
function lt(t) {
  if (!t) return null;
  const e = qt();
  return t in e ? e[t] : null;
}
function pt(t, e) {
  if (!t) return;
  const n = qt();
  e == null ? delete n[t] : n[t] = String(e);
  const c = Object.keys(n).map(function(d) {
    const i = n[d];
    return i === "" ? d : d + ":" + encodeURIComponent(i);
  }).join("&");
  Wr(location.hash) !== c && (location.hash = c);
}
function xn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function At(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function Vr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function an(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Gr(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function sn(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), c = a ? a.split(",").map(function(d) {
    try {
      return decodeURIComponent(d);
    } catch {
      return d;
    }
  }).filter(Boolean) : [];
  return { key: n, values: c };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = qt, window.Ashlar.hashGet = lt, window.Ashlar.hashSet = pt, window.Ashlar.hashLinkClick = xn, window.Ashlar.resolveHashNamespace = At, window.Ashlar.hashSortEncode = Vr, window.Ashlar.hashSortDecode = an, window.Ashlar.hashFilterEncode = Gr, window.Ashlar.hashFilterDecode = sn);
function si(t) {
  return (t || "").replace(/^\?/, "");
}
function on(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = si(e);
  if (!a) return n;
  const c = new URLSearchParams(a);
  for (const [d, i] of c.entries())
    n[d] = i;
  return n;
}
function Nt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function Be(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function It(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "_" + e : a : e || null;
}
function $r(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function ln(t, e) {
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
function Qr(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function cn(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = on, window.Ashlar.queryGet = Nt, window.Ashlar.querySet = Be, window.Ashlar.resolveQueryParam = It, window.Ashlar.querySortEncode = $r, window.Ashlar.querySortDecode = ln, window.Ashlar.queryFilterEncode = Qr, window.Ashlar.queryFilterDecode = cn);
function xe(t, e, n, a) {
  const c = typeof a == "number" ? a : 4, d = window.innerWidth, i = window.innerHeight, o = e.width, s = e.height, r = (n || "bottom").split("-"), l = r[0], f = r[1] === "start" || r[1] === "end" ? r[1] : "center", g = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, u = g[l] || g.bottom;
  function h(S) {
    return S === "top" || S === "bottom" ? f === "start" ? t.left : f === "end" ? t.right - o : t.left + (t.width - o) / 2 : f === "start" ? t.top : f === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function v(S) {
    let C, R, y = !0;
    return S === "top" ? (C = t.top - c - s, R = h(S), C < 0 && (y = !1)) : S === "bottom" ? (C = t.bottom + c, R = h(S), C + s > i && (y = !1)) : S === "left" ? (C = h(S), R = t.left - c - o, R < 0 && (y = !1)) : (C = h(S), R = t.right + c, R + o > d && (y = !1)), { top: C, left: R, side: S, fits: y };
  }
  let m = null;
  for (let S = 0; S < u.length; S++) {
    const C = v(u[S]);
    if (C.fits) {
      m = C;
      break;
    }
  }
  m || (m = v(u[0]));
  let p = m.top, A = m.left;
  return o >= d ? A = 0 : (A < 0 && (A = 0), A + o > d && (A = d - o)), s >= i ? p = 0 : (p < 0 && (p = 0), p + s > i && (p = i - s)), { top: p, left: A, placement: m.side };
}
function dn(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, c = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const d = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = c, { width: d, height: i };
}
let re = null;
const oi = "ashlar:storage-salt:v1", Wn = 32768;
function Vn(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += Wn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + Wn, n))
    );
  return btoa(e);
}
function Gn(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let c = 0; c < n; c++)
    a[c] = e.charCodeAt(c);
  return a;
}
function Xr(t, e) {
  let n = re, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function li(t, e = {}) {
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
  const c = e.salt || oi, d = typeof c == "string" ? a.encode(c) : c, i = e.iterations || 1e5, o = await crypto.subtle.importKey(
    "raw",
    a.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: d,
      iterations: i,
      hash: "SHA-256"
    },
    o,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function $n(t, e = {}) {
  if (!t) {
    re = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    re = await li(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), re = null, n;
  }
}
function fe() {
  return re;
}
async function ci(t, e, n) {
  const { key: a } = Xr(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const c = new TextEncoder(), d = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), o = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: d },
      a,
      c.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Vn(d),
      data: Vn(new Uint8Array(o))
    };
  } catch (c) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", c), new Error("[ashlar-crypto] Encryption failed: " + (c && c.message ? c.message : String(c)));
  }
}
async function di(t, e, n) {
  const { key: a, options: c } = Xr(e), d = c.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!a) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const i = new TextDecoder(), o = Gn(t.iv), s = Gn(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: o },
      a,
      s
    ), l = i.decode(r);
    try {
      return JSON.parse(l);
    } catch {
      return l;
    }
  } catch (i) {
    if (d)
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
function Yr(t, e = 100, n = 0) {
  const a = parseFloat(String(t)) || 0, c = parseFloat(String(e)) || 100, d = parseFloat(String(n)) || 0, i = Math.max(d, Math.min(a, c)), o = c - d;
  let s = 0;
  return o > 0 && (s = (i - d) / o * 100), s = Math.max(0, Math.min(100, s)), {
    value: a,
    min: d,
    max: c,
    clampedValue: i,
    percentage: s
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
    const n = e < 1e11 ? e * 1e3 : e, a = new Date(n);
    return isNaN(a.getTime()) ? null : a;
  }
  if (typeof t == "string") {
    const n = t.trim();
    if (!n) return null;
    const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n);
    if (a) {
      const d = +a[1], i = +a[2], o = +a[3], s = new Date(d, i - 1, o);
      return s.getFullYear() !== d || s.getMonth() !== i - 1 || s.getDate() !== o ? null : s;
    }
    const c = new Date(n);
    return isNaN(c.getTime()) ? null : c;
  }
  return null;
}
function Ht(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), a = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + a;
}
const bt = {};
function se(t) {
  const e = t || "default";
  if (!bt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), a = n.formatToParts(1234.5);
    let c = "", d = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (c = a[i].value), a[i].type === "decimal" && (d = a[i].value);
    bt[e] = { groupSep: c, decimalSep: d, fmt: n };
  }
  return bt[e];
}
function Rn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function ui(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = se(e), c = Rn(n, a.groupSep, a.decimalSep);
  if (c === "" || c === "-") return NaN;
  const d = parseFloat(c);
  return isNaN(d) ? NaN : d;
}
function nt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", c = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, d = n.userDecimals != null ? n.userDecimals : null;
  if (c !== null) {
    const i = a + "|max:" + c;
    return bt[i] || (bt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: c
    })), bt[i].format(t);
  }
  if (d !== null && d > 0) {
    const i = a + "|exact:" + d;
    return bt[i] || (bt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: d,
      maximumFractionDigits: d
    })), bt[i].format(t);
  }
  return se(e).fmt.format(t);
}
function te(t) {
  return String(t || "").trim().toLowerCase();
}
function un(t) {
  const e = te(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function hi(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function Jr(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (n.indexOf(e[a]) === -1) return !1;
  return !0;
}
function fi(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function qn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function pi(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function mi(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function gi(t, e) {
  return (e || "GET") + " " + (t || "");
}
function _i(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function a(i, o) {
    o = o || {};
    const s = pi(i), r = mi(i, o), l = gi(s, r);
    _i(r) && e.has(l) && (e.get(l).abort(), e.delete(l));
    const f = new AbortController(), g = o.signal;
    let u = null;
    g && (g.aborted ? f.abort(g.reason) : (u = function() {
      f.abort(g.reason);
    }, g.addEventListener("abort", u, { once: !0 })));
    const h = Object.assign({}, o, { signal: f.signal });
    return e.set(l, f), t(i, h).finally(function() {
      g && u && g.removeEventListener("abort", u), e.get(l) === f && e.delete(l);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function c(i) {
    if (!i.detail || !i.detail.url) return;
    const o = i.target, s = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const l = new AbortController(), f = i.detail.signal;
    let g = null;
    f && (f.aborted ? l.abort(f.reason) : (g = function() {
      l.abort(f.reason);
    }, f.addEventListener("abort", g, { once: !0 }))), r && n.set(r, l);
    const u = { method: s, signal: l.signal };
    i.detail.body !== void 0 && (u.body = i.detail.body), window.fetch(i.detail.url, u).then(function(h) {
      f && g && f.removeEventListener("abort", g), r && n.get(r) === l && n.delete(r), q(o, "ashlar-http:response", {
        ok: h.ok,
        status: h.status,
        response: h
      });
    }).catch(function(h) {
      f && g && f.removeEventListener("abort", g), r && n.get(r) === l && n.delete(r), !(h && h.name === "AbortError") && q(o, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: h
      });
    });
  }
  function d(i) {
    const o = i.detail || {};
    o.all ? window.Ashlar.http.cancelAll() : o.key ? window.Ashlar.http.cancelByKey(o.key) : o.url && window.Ashlar.http.cancel(o.url);
  }
  document.addEventListener("ashlar-http:request", c), document.addEventListener("ashlar-http:cancel", d), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(i) {
      let o = !1;
      return e.forEach(function(s, r) {
        r.endsWith(" " + i) && (s.abort(), e.delete(r), o = !0);
      }), o;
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
      return e.forEach(function(o, s) {
        const r = s.indexOf(" ");
        i.push({ method: s.slice(0, r), url: s.slice(r + 1) });
      }), n.forEach(function(o, s) {
        i.push({ key: s });
      }), i;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", c), document.removeEventListener("ashlar-http:cancel", d), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: Q, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = Y(n), c = /* @__PURE__ */ new Map();
  function d(i) {
    if (this.dom = i, X(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    ni(), this._held = !0;
    const o = this, s = this.url;
    let r = c.get(s);
    return r || (r = fetch(s).then(function(l) {
      if (!l.ok)
        throw new Error("HTTP error! status: " + l.status);
      return l.text();
    }).catch(function(l) {
      throw c.delete(s), l;
    }), c.set(s, r)), r.then(function(l) {
      if (o._destroyed) return;
      const f = document.createElement("template");
      f.innerHTML = l, o.dom.content.appendChild(f.content), q(o.dom, "ashlar-include:loaded", { target: o.dom, url: o.url }), o._held && (o._held = !1, je());
    }).catch(function(l) {
      o._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + o.url + ":", l), q(o.dom, "ashlar-include:error", { target: o.dom, url: o.url, error: l }), o._held && (o._held = !1, je()));
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, je()), delete this.dom[e]);
  }, z(t, e, d, "ashlar-include", {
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
  function c(d) {
    this.dom = d, X(this, d, a), this._baseAction = d.getAttribute("action") || "";
    const i = this;
    function o() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let l = 0; l < r.length; l++)
        r[l].hasAttribute("data-ashlar-initial-value") || r[l].setAttribute("data-ashlar-initial-value", r[l].getAttribute("value") || "");
    }
    function s() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let l = 0; l < r.length; l++)
        r[l].value = r[l].getAttribute("data-ashlar-initial-value") || "";
    }
    return o(), this._onLnFill = function(r) {
      r.target === i.dom && (r.detail ? (o(), i.fill(r.detail), i._applyActionMode(r.detail)) : (i.dom.reset(), s()));
    }, this._onReset = function() {
      i._applyActionMode(null), s();
    }, d.addEventListener("ashlar-fill", this._onLnFill), d.addEventListener("reset", this._onReset), this;
  }
  c.prototype.fill = function(d) {
    const i = wn(this.dom, d);
    for (let o = 0; o < i.length; o++) {
      const s = i[o], r = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, c.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const d = this.dom.elements;
    for (let i = 0; i < d.length; i++) {
      const o = d[i], s = o.tagName === "SELECT" || o.type === "checkbox" || o.type === "radio";
      o.dispatchEvent(new Event(s ? "change" : "input", { bubbles: !0 }));
    }
  }, c.prototype._ensureMethodInput = function() {
    let d = this.dom.querySelector('input[name="_method"]');
    return d || (d = document.createElement("input"), d.type = "hidden", d.name = "_method", d.value = "", this.dom.appendChild(d)), d;
  }, c.prototype._applyActionMode = function(d) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const i = d && d.id != null && d.id !== "" ? d.id : null, o = this._ensureMethodInput();
    if (i !== null) {
      const s = this._actionEdit;
      s ? this.dom.setAttribute("action", s.replace(":id", encodeURIComponent(i))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(i)), o.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), o.value = "";
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, z(t, e, c, "ashlar-form", {
    attributes: n
  });
})();
const Qn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function Xn(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function yi(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function bi(t, e) {
  const n = [];
  if (t) {
    const a = Object.keys(Qn);
    for (let c = 0; c < a.length; c++) {
      const d = a[c], i = Qn[d];
      t[i] && n.push(d);
    }
  }
  if (e) {
    const a = Array.from(e);
    for (let c = 0; c < a.length; c++)
      a[c] && n.indexOf(a[c]) === -1 && n.push(a[c]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", c = "ashlar-validate-valid", d = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function o(s) {
    this.dom = s, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, l = s.tagName, f = s.type, g = l === "SELECT" || f === "checkbox" || f === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(h) {
      const v = h.detail && h.detail.error;
      if (!v) return;
      r._customErrors.add(v), r._touched = !0;
      const m = r._getErrorItems();
      if (m)
        for (let p = 0; p < m.length; p++)
          m[p].key === v && m[p].el.classList.remove("hidden");
      s.classList.remove(c), s.classList.add(d), s.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(h) {
      const v = h.detail && h.detail.error, m = r._getErrorItems();
      if (v) {
        if (r._customErrors.delete(v), m)
          for (let p = 0; p < m.length; p++)
            m[p].key === v && m[p].el.classList.add("hidden");
      } else {
        if (m)
          for (let p = 0; p < m.length; p++)
            r._customErrors.has(m[p].key) && m[p].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, g || s.addEventListener("input", this._onInput), s.addEventListener("change", this._onChange), s.addEventListener("ashlar-validate:set-custom", this._onSetCustom), s.addEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const u = s.form;
    return u && (u.hasAttribute("novalidate") || u.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(h) {
      r._touched = !0, !r.validate() && h.detail && h.detail.invalidFields && h.detail.invalidFields.push(r.dom);
    }, u.addEventListener("reset", this._onFormReset), u.addEventListener("ashlar-validate:request-validate", this._onValidateRequest), u._ashlarValidateGateBound || (u._ashlarValidateGateBound = !0, u.addEventListener("submit", function(h) {
      const v = { invalidFields: [] };
      q(u, "ashlar-validate:request-validate", v), v.invalidFields.length > 0 && (h.preventDefault(), v.invalidFields.sort((m, p) => m.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), v.invalidFields[0].focus());
    }))), yi(s) && (this._touched = !0, this.validate()), this;
  }
  o.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const s = this.dom.closest(":has(> [" + n + "])");
    if (s) {
      const r = s.querySelector("[" + n + "]");
      if (r) {
        const l = r.querySelectorAll("[" + a + "]");
        this._errorItems = [];
        for (let f = 0; f < l.length; f++)
          this._errorItems.push({
            el: l[f],
            key: l[f].getAttribute(a)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, o.prototype.validate = function() {
    const s = this.dom, r = s.validity, l = Xn(r, this._customErrors.size), f = bi(r, this._customErrors), g = this._getErrorItems();
    if (g)
      for (let v = 0; v < g.length; v++) {
        const m = !f.includes(g[v].key);
        g[v].el.classList.contains("hidden") !== m && g[v].el.classList.toggle("hidden", m);
      }
    s.classList.contains(c) !== l && s.classList.toggle(c, l), s.classList.contains(d) === l && s.classList.toggle(d, !l);
    const u = l ? "false" : "true";
    return s.getAttribute("aria-invalid") !== u && s.setAttribute("aria-invalid", u), q(s, l ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: s, field: s.name, errors: f }), l;
  }, o.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(c) && this.dom.classList.remove(c), this.dom.classList.contains(d) && this.dom.classList.remove(d), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const s = this._getErrorItems();
    if (s)
      for (let r = 0; r < s.length; r++)
        s[r].el.classList.contains("hidden") || s[r].el.classList.add("hidden");
  }, Object.defineProperty(o.prototype, "isValid", {
    get: function() {
      return Xn(this.dom.validity, this._customErrors.size);
    }
  }), o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const s = this.dom.form;
    s && (this._onFormReset && s.removeEventListener("reset", this._onFormReset), this._onValidateRequest && s.removeEventListener("ashlar-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(c, d), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, z(t, e, o, "ashlar-validate", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let c = null;
  const d = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(h) {
    return this.dom = h, o(h), this;
  }
  i.prototype.destroy = function() {
    l(this.dom);
  };
  function o(h) {
    const v = g(h);
    s(v.links), r(v.forms);
  }
  function s(h) {
    for (const v of h) {
      if (v[e + "Trigger"] || v.hostname && v.hostname !== window.location.hostname) continue;
      const m = v.getAttribute("href");
      if (m && m.includes("#")) continue;
      const p = function(A) {
        if (!vr(A, v)) return;
        const S = A.target.closest(a);
        if (S && S !== v && v.contains(S)) return;
        A.preventDefault();
        const C = v.getAttribute("href");
        C && f("GET", C, null, v);
      };
      v.addEventListener("click", p), v[e + "Trigger"] = p;
    }
  }
  function r(h) {
    for (const v of h) {
      if (v[e + "Trigger"]) continue;
      if (v.hasAttribute(n)) {
        v[e + "ScopeWarned"] || (v[e + "ScopeWarned"] = !0, j("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const m = function(p) {
        if (p.defaultPrevented) return;
        p.preventDefault();
        const A = v.method.toUpperCase(), S = v.action, C = new FormData(v);
        for (const R of v.querySelectorAll('button, input[type="submit"]'))
          R.disabled = !0;
        f(A, S, C, v, function() {
          for (const R of v.querySelectorAll('button, input[type="submit"]'))
            R.disabled = !1;
        });
      };
      v.addEventListener("submit", m), v[e + "Trigger"] = m;
    }
  }
  function l(h) {
    if (!h[e]) return;
    const v = g(h);
    for (const m of v.links)
      m[e + "Trigger"] && (m.removeEventListener("click", m[e + "Trigger"]), delete m[e + "Trigger"]);
    for (const m of v.forms)
      m[e + "Trigger"] && (m.removeEventListener("submit", m[e + "Trigger"]), delete m[e + "Trigger"]);
    delete h[e];
  }
  function f(h, v, m, p, A) {
    if (G(p, "ashlar-ajax:before-start", { method: h, url: v }).defaultPrevented) return;
    h === "GET" && c && c(), q(p, "ashlar-ajax:start", { method: h, url: v }), p.classList.add("ashlar-ajax--loading");
    const C = document.createElement("span");
    C.className = "ashlar-ajax-spinner", p.appendChild(C);
    function R() {
      p.classList.remove("ashlar-ajax--loading");
      const T = p.querySelector(".ashlar-ajax-spinner");
      T && T.remove(), A && A();
    }
    let y = v;
    const _ = document.querySelector('meta[name="csrf-token"]'), E = _ ? _.getAttribute("content") : null;
    m instanceof FormData && E && m.append("_token", E);
    const w = {
      method: h,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (w.headers["X-CSRF-TOKEN"] = E), h === "GET" && m) {
      const T = new URLSearchParams(m);
      y = v + (v.includes("?") ? "&" : "?") + T.toString();
    } else h !== "GET" && m && (w.body = m);
    let b = null;
    if (h === "GET") {
      const T = new AbortController();
      w.signal = T.signal, b = function() {
        c = null, T.abort(), R(), q(p, "ashlar-ajax:aborted", { method: h, url: y });
      }, c = b;
    }
    fetch(y, w).then(function(T) {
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
      b && c === b && (c = null);
      const L = T.status, k = T.data, x = T.parseError;
      if (T.ok && !x) {
        if (k && k.title && (document.title = k.title), k && k.content)
          for (const D in k.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = k.content[D]);
          }
        if (p.tagName === "A") {
          const D = p.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else p.tagName === "FORM" && p.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", y);
        q(p, "ashlar-ajax:success", { method: h, url: y, data: k });
      } else
        q(p, "ashlar-ajax:error", {
          method: h,
          url: y,
          status: L,
          data: k,
          error: x || null
        });
      R(), q(p, "ashlar-ajax:complete", { method: h, url: y });
    }).catch(function(T) {
      T && T.name === "AbortError" || (b && c === b && (c = null), q(p, "ashlar-ajax:error", { method: h, url: y, status: 0, data: null, error: T }), R(), q(p, "ashlar-ajax:complete", { method: h, url: y }));
    });
  }
  function g(h) {
    const v = { links: [], forms: [] };
    return h.tagName === "A" && h.getAttribute(t) !== "false" ? v.links.push(h) : h.tagName === "FORM" && h.getAttribute(t) !== "false" ? v.forms.push(h) : (v.links = Array.from(h.querySelectorAll('a:not([data-ashlar-ajax="false"])')), v.forms = Array.from(h.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), v;
  }
  const u = z(t, e, i, "ashlar-ajax", {
    attributes: d,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(h, v) {
      if (h.getAttribute(t) !== "false")
        for (const m of v.addedNodes)
          m.nodeType === 1 && o(m);
    }
  });
  u.destroy = l;
})();
function vi(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const c = n ? !a : !t.some((r) => r.match), d = [], i = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const l = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !l && r.targetEl && d.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || i.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  i.sort((r, l) => r.regionKey === "__primary__" ? -1 : l.regionKey === "__primary__" ? 1 : 0);
  const s = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: c, clears: d, swaps: i, owner: s };
}
function ae(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function wi(t, e) {
  const n = ae(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function Zr(t, e) {
  const n = ae(e);
  if (!n) return t || "/";
  const a = t || "/", c = a.indexOf("#"), d = c !== -1 ? a.slice(0, c) : a, i = c !== -1 ? a.slice(c) : "", o = d.indexOf("?"), s = o !== -1 ? d.slice(0, o) : d, r = o !== -1 ? d.slice(o) : "";
  let l;
  if (s === n)
    l = n + "/";
  else if (s.startsWith(n + "/"))
    l = s;
  else {
    const f = s.startsWith("/") ? s : "/" + s;
    l = f === "/" ? n + "/" : n + f;
  }
  return l + r + i;
}
function ta(t, e) {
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
    const c = new URL(n, e);
    return c.origin === "null" || c.protocol !== "http:" && c.protocol !== "https:" ? { ok: !1, reason: "unsafe" } : c.origin !== e ? { ok: !1, reason: "cross-origin" } : { ok: !0, relativeUrl: c.pathname + c.search + c.hash };
  } catch {
    return { ok: !1, reason: "unsafe" };
  }
}
function hn() {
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
const ea = {
  navigate: function(t) {
    oe(t, { historyAction: "push" });
  },
  replace: function(t) {
    oe(t, { historyAction: "replace" });
  },
  base: function() {
    return hn();
  },
  toUrl: function(t) {
    return Zr(t, hn());
  },
  current: function() {
    return Re === null ? null : {
      path: Re,
      fullPath: aa,
      base: ia,
      params: sa,
      query: oa,
      route: la,
      regions: ra
    };
  }
}, In = "data-ashlar-route", na = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = ea);
function We(t) {
  fa(t), ha(t), mt.size > 0 && ua();
}
const Ai = {
  "data-ashlar-route": { effect: We, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: We, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: We, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, mt = /* @__PURE__ */ new Map(), Ve = /* @__PURE__ */ new WeakMap();
let ra = /* @__PURE__ */ new Map(), Yn = !1, Re = null, aa = null, ia = "", sa = {}, oa = {}, la = null, fn = !1;
function Jn(t, e, n) {
  fn ? queueMicrotask(function() {
    q(t, e, n);
  }) : q(t, e, n);
}
function Dn(t) {
  try {
    const o = new URL(t, window.location.origin);
    t = o.pathname + o.search + o.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const c = {};
  if (a) {
    const o = new URLSearchParams(a);
    for (const [s, r] of o.entries())
      c[s] = r;
  }
  const d = hn();
  return { path: wi(n, d), query: c, base: d };
}
function ca(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, c = Math.max(n.length, a.length);
  for (let d = 0; d < c; d++) {
    const i = n[d], o = a[d];
    if (i === void 0) return 1;
    if (o === void 0) return -1;
    if (i === "*") return 1;
    if (o === "*") return -1;
    const s = i.startsWith(":"), r = o.startsWith(":");
    if (s && !r) return 1;
    if (!s && r) return -1;
  }
  return 0;
}
function da(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const c = a.segments, d = {};
    let i = !0;
    if (!(n.length > c.length && c[c.length - 1] !== "*")) {
      for (let o = 0; o < c.length; o++) {
        const s = c[o], r = n[o];
        if (s === "*") {
          d.wildcard = n.slice(o).join("/");
          break;
        }
        if (r === void 0) {
          i = !1;
          break;
        }
        if (s.startsWith(":"))
          d[s.slice(1)] = decodeURIComponent(r);
        else if (s !== r) {
          i = !1;
          break;
        }
      }
      if (i && (c.indexOf("*") !== -1 || n.length <= c.length))
        return { route: a, params: d };
    }
  }
  return null;
}
function pn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const c = document.getElementById(t);
    return !c && n && j(`[ashlar-router] Explicit target element #${t} not found in DOM`), c;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && j("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function Zn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const c of n)
    for (const d of Object.keys(c))
      if (d.startsWith("ashlar") && c[d] && typeof c[d].destroy == "function")
        try {
          c[d].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${d} on element:`, c, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const c of a) {
    const d = c.ashlarPopover;
    if (d && d.trigger && t.contains(d.trigger))
      try {
        d.destroy();
      } catch (i) {
        console.error("[ashlar-router] Error destroying open popover:", i);
      }
  }
}
function oe(t, e = {}) {
  if (typeof t != "string" || !Ft(t, "href")) {
    j("[ashlar-router] Refusing unsafe navigation URL:", t);
    return;
  }
  const n = typeof window < "u" && window.location ? window.location.origin : "", a = ta(t, n);
  if (!a.ok) {
    const p = a.reason === "cross-origin" ? "cross-origin" : a.reason === "non-http" ? "non-HTTP" : "unsafe";
    j(`[ashlar-router] Refusing ${p} navigation URL:`, t);
    return;
  }
  const { path: c, query: d, base: i } = Dn(a.relativeUrl), o = Zr(a.relativeUrl, i), s = /* @__PURE__ */ new Map();
  for (const [p, A] of mt)
    s.set(p, da(c, A.sorted));
  const r = s.get("__primary__") || null, l = pn("__primary__", { warn: !!r }), f = mt.has("__primary__"), g = [];
  for (const [p, A] of s) {
    const S = p === "__primary__" ? l : pn(p, { warn: !1 }), C = !S && !!(r && r.route && r.route.templateNode && r.route.templateNode.content && r.route.templateNode.content.querySelector("#" + CSS.escape(p)));
    !S && !C && A && j(`[ashlar-router] Explicit target element #${p} not found in DOM`), g.push({
      regionKey: p,
      match: A,
      targetEl: S,
      isPending: C,
      hasKeep: !!S && S.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!S && S.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!S && S.children.length > 0,
      mountedTemplate: S && Ve.get(S) || null
    });
  }
  const u = vi(g, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: f,
    primaryMatch: r
  });
  if (u.notFound) {
    Jn(document.body, "ashlar-router:not-found", { path: c });
    return;
  }
  if (G(l || document.body, "ashlar-router:before-navigate", {
    from: Re,
    to: o,
    path: c,
    params: r ? r.params : {},
    query: d
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", o) : e.historyAction === "replace" && window.history.replaceState(null, "", o);
  const v = function() {
    for (const p of u.clears)
      Zn(p.targetEl), p.targetEl.replaceChildren(), Ve.delete(p.targetEl);
    for (const p of u.swaps) {
      if ((p.isPending || !p.targetEl || !document.contains(p.targetEl)) && (p.targetEl = p.regionKey === "__primary__" ? l : document.getElementById(p.regionKey)), !p.targetEl) {
        j(`[ashlar-router] Target element #${p.regionKey} could not be resolved`);
        continue;
      }
      if (p.skipMount || (Zn(p.targetEl), p.targetEl.replaceChildren(p.match.route.templateNode.content.cloneNode(!0))), Ve.set(p.targetEl, p.match.route.templateNode), u.owner && p.regionKey === u.owner.regionKey) {
        if (p.match.route.title) {
          let A = p.match.route.title;
          if (p.match.params)
            for (const [S, C] of Object.entries(p.match.params))
              A = A.replace(new RegExp("\\{\\{\\s*" + S + "\\s*\\}\\}", "g"), C);
          document.title = A;
        }
        if (!e.isHydration) {
          p.targetEl.hasAttribute("tabindex") || p.targetEl.setAttribute("tabindex", "-1");
          const A = p.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          A ? (A.setAttribute("tabindex", "-1"), A.focus()) : p.targetEl.focus(), p.regionKey === "__primary__" && p.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Jn(p.targetEl, "ashlar-router:navigated", {
        path: c,
        fullPath: o,
        base: i,
        params: p.match.params,
        query: d,
        route: p.match.route,
        target: p.targetEl,
        region: p.regionKey,
        isHydration: !!e.isHydration
      });
    }
    Re = c, aa = o, ia = i, oa = d, la = r ? r.route : null, sa = r ? r.params : {}, ra = new Map(
      Array.from(s.entries()).map(([p, A]) => [p, A ? { route: A.route, params: A.params } : null])
    );
  }, m = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !m ? document.startViewTransition(v) : v();
}
function Ei(t) {
  const e = t.target.closest("a");
  if (!e || !vr(t, e)) return;
  const n = e.getAttribute("href"), a = typeof window < "u" && window.location ? window.location.origin : "", c = ta(n, a);
  if (!c.ok) return;
  const { path: d } = Dn(c.relativeUrl);
  for (const i of mt.values())
    if (da(d, i.sorted)) {
      t.preventDefault(), oe(c.relativeUrl, { historyAction: "push" });
      return;
    }
}
function Si(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let c = 0; c < n.length; c++) {
    const d = n[c];
    if (t[d] !== e[d]) return !1;
  }
  return !0;
}
function Ti() {
  const t = window.location.pathname + window.location.search, e = ea.current();
  if (e && e.path != null) {
    const n = Dn(t);
    if (e.path === n.path && Si(e.query, n.query))
      return;
  }
  oe(t, { historyAction: "skip" });
}
function ua() {
  Yn || (Yn = !0, gt(function() {
    document.addEventListener("click", Ei), window.addEventListener("popstate", Ti), fn = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    oe(t, { historyAction: "replace", isHydration: !0 }), fn = !1;
  }, "ashlar-router"));
}
function ha(t) {
  const e = t.getAttribute(In);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    j(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const a = n || "__primary__";
  mt.has(a) || mt.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const c = mt.get(a);
  if (c.routes.has(e)) {
    j(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const d = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), o = {
    pattern: e,
    segments: i,
    target: n,
    title: d,
    templateNode: t
  }, s = pn(a);
  s && s.contains(t) && j(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), c.routes.set(e, o), c.sorted = Array.from(c.routes.values()).sort(ca);
}
function fa(t) {
  const e = t.getAttribute(In);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", c = mt.get(a);
  c && (c.routes.delete(e), c.sorted = Array.from(c.routes.values()).sort(ca), c.routes.size === 0 && mt.delete(a));
}
function pa(t) {
  return this.dom = t, ha(t), this;
}
pa.prototype.destroy = function() {
  fa(this.dom), delete this.dom[na];
};
z(In, na, pa, "ashlar-router", {
  attributes: Ai,
  onInit: function() {
    mt.size > 0 && ua();
  }
});
(function() {
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", a = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-modal": {
      type: "enum",
      values: ["open", "close"],
      fallback: "close",
      effect: l,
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
  }, d = /* @__PURE__ */ new Set();
  let i = null;
  function o() {
    i || (i = function(f) {
      if (Ot(f)) return;
      const g = f.target.closest("[" + n + "]");
      if (!g || bn(g)) return;
      const u = g.getAttribute(n);
      if (!u) return;
      const h = document.getElementById(u);
      !h || !h[e] || (f.preventDefault(), g.hasAttribute("data-ashlar-modal-mode") ? h.setAttribute("data-ashlar-modal-mode", g.getAttribute("data-ashlar-modal-mode")) : h.hasAttribute("data-ashlar-modal-mode") && h.setAttribute("data-ashlar-modal-mode", "new"), h.setAttribute(t, "open"));
    }, document.addEventListener("click", i));
  }
  function s() {
    d.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function r(f) {
    this.dom = f, this.isOpen = f.getAttribute(t) === "open";
    const g = this;
    return this._onRequestOpen = function() {
      g.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      g.dom.setAttribute(t, "close");
    }, this._onCancel = function(u) {
      u.preventDefault(), g.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !g.isOpen || g.dom.getAttribute(t) !== "open" || g.dom.open || (g._isNativeClosing = !0, g.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(u) {
      const h = u.target.closest("[" + a + "]");
      h && g.dom.contains(h) && (u.preventDefault(), g.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), d.add(this), o(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), q(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  r.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, r.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, r.prototype.toggle = function() {
    const f = this.dom.getAttribute(t);
    this.dom.setAttribute(t, f === "open" ? "close" : "open");
  }, r.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), d.delete(this), s(), this.isOpen) {
        const f = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(u) {
            return u !== f;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function l(f) {
    const g = f[e];
    if (!g) return;
    const u = !!g._isNativeClosing;
    g._isNativeClosing = !1;
    const v = f.getAttribute(t) === "open";
    if (v === g.isOpen) {
      v && f.isConnected && !f.open && typeof f.showModal == "function" && f.showModal();
      return;
    }
    if (v) {
      if (G(f, "ashlar-modal:before-open", { modalId: f.id, target: f }).defaultPrevented) {
        f.setAttribute(t, "close");
        return;
      }
      g.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof f.showModal == "function" && f.showModal();
      const p = f.querySelector("[autofocus]");
      if (p && ft(p))
        p.focus();
      else {
        const A = f.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(A, ft);
        if (S) S.focus();
        else {
          const C = f.querySelectorAll("a[href], button:not([disabled])"), R = Array.prototype.find.call(C, ft);
          R && R.focus();
        }
      }
      q(f, "ashlar-modal:open", { modalId: f.id, target: f });
    } else {
      if (!u && G(f, "ashlar-modal:before-close", { modalId: f.id, target: f }).defaultPrevented) {
        f.setAttribute(t, "open");
        return;
      }
      g.isOpen = !1, f.hasAttribute("data-ashlar-modal-mode") && f.setAttribute("data-ashlar-modal-mode", "new"), typeof f.close == "function" && f.open && f.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), q(f, "ashlar-modal:close", { modalId: f.id, target: f });
    }
  }
  z(t, e, r, "ashlar-modal", {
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
  document.addEventListener("click", function(r) {
    if (r.ctrlKey || r.metaKey || r.button === 1) return;
    const l = r.target.closest('a[href^="#"]');
    if (!l) return;
    const f = l.getAttribute("href"), g = qt(f);
    for (const u in g) {
      const h = document.getElementById(u);
      if (h && h.ashlarModal) {
        if (!xn(r)) return;
        pt(u, g[u]), h.ashlarModal.isOpen || q(h, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && q(r, "ashlar-modal:request-open", {});
  }
  function c(r) {
    if (!r || !r.id || !location.hash) return;
    const l = qt(location.hash);
    r.id in l && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in qt(location.hash) && a(r);
    }));
  }
  function d() {
    const r = location.hash;
    if (!r) return;
    const l = qt(r);
    for (const f in l) {
      const g = document.getElementById(f);
      g && c(g);
    }
  }
  function i(r) {
    const l = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let g = 0; g < l.length; g++) {
      const u = l[g];
      r && r.contains(u) || u.querySelector('[data-ashlar-toggle="open"]') && u.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const f = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let g = 0; g < f.length; g++) {
      const u = f[g];
      r && r.contains(u) || u.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function o() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let l = 0; l < r.length; l++) {
      const f = r[l], g = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(f.id) : f.id;
      (f.classList.contains("app-sidebar") || f.parentElement && f.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + g + '"][data-ashlar-toggle-action="close"]')) && f.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", d), document.addEventListener("ashlar-router:navigated", function(r) {
    d(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && o());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), Ne({
    query: "[data-ashlar-modal]",
    onInit: c
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const l = r.target;
    l && l.id && lt(l.id) !== null && pt(l.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const f = (r.detail || {}).data;
    if (f && f.message) {
      const u = f.message;
      q(window, "ashlar-toast:enqueue", {
        type: u.type || "success",
        title: u.title || "",
        message: typeof u == "string" ? u : u.body || ""
      });
    }
    const g = r.target.closest("[data-ashlar-modal]");
    g && g.ashlarModal && (g.id && lt(g.id) !== null && pt(g.id, null), q(g, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const f = (r.detail || {}).data;
    if (f && f.message) {
      const g = f.message;
      q(window, "ashlar-toast:enqueue", {
        type: g.type || "error",
        title: g.title || "",
        message: typeof g == "string" ? g : g.body || ""
      });
    }
  }), document.addEventListener("ashlar-upload:error", function(r) {
    const l = r.detail || {};
    l.message && q(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: l.message
    });
  });
  function s(r) {
    return this.dom = r, this;
  }
  s.prototype.destroy = function() {
    delete this.dom[e];
  }, z(t, e, s, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: d
  });
})();
function ki(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, a = 0;
  for (let c = 0; c < t.length && n > 0; c++)
    a = c + 1, /[0-9]/.test(t[c]) && n--;
  return n > 0 && (a = t.length), a;
}
(function() {
  const t = "data-ashlar-number", e = "ashlarNumber";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(l) {
    const f = l[e];
    f && (f.isTextElement ? f._initTextElement() : isNaN(f.value) || f._displayFormatted(f.value));
  }
  const a = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, c = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), d = /* @__PURE__ */ new Set();
  let i = !1;
  function o() {
    $t(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      d.forEach(function(l) {
        l.isTextElement ? l._formatTextContent() : isNaN(l.value) || l._displayFormatted(l.value);
      });
    }));
  }
  function s(l) {
    if (l[e]) return l[e];
    l[e] = this, this.dom = l;
    const f = this;
    if (d.add(this), o(), l.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(h) {
        h.target === l && (f._animating = !0);
      }, this._onCountDone = function(h) {
        h.target === l && (f._animating = !1, f._formatTextContent());
      }, l.addEventListener("ashlar-count:start", this._onCountStart), l.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const g = document.createElement("input");
    g.type = "hidden", g.name = l.name, l.removeAttribute("name"), l.hasAttribute("data-ashlar-fill-as") && g.setAttribute("data-ashlar-fill-as", l.getAttribute("data-ashlar-fill-as")), l.type = "text", l.setAttribute("inputmode", "decimal"), l.insertAdjacentElement("afterend", g), this._hidden = g, Object.defineProperty(g, "value", {
      get: function() {
        return c.get.call(g);
      },
      set: function(h) {
        if (c.set.call(g, h), h !== "" && !isNaN(parseFloat(h))) {
          const v = f.dom.getAttribute("data-ashlar-number-decimals");
          f._setDisplayRaw(nt(parseFloat(h), Z(f.dom), { maxDecimals: v }));
        } else
          f._setDisplayRaw("");
        f.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), An(l, c, {
      get: function() {
        return c.get.call(l);
      },
      set: function(h) {
        if (h === "") {
          f._setDisplayRaw(""), f._setHiddenRaw(""), l.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const v = typeof h == "number" ? h : parseFloat(String(h));
        if (isNaN(v))
          f._setDisplayRaw(String(h)), f._setHiddenRaw("");
        else {
          f._setHiddenRaw(v);
          const m = l.getAttribute("data-ashlar-number-decimals");
          f._setDisplayRaw(nt(v, Z(l), { maxDecimals: m }));
        }
        l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      f._handleInput();
    }, l.addEventListener("input", this._onInput), this._onKeyDown = function(h) {
      if (h.key !== "Backspace") return;
      const v = l.selectionStart, m = l.selectionEnd;
      if (v !== m || v === 0) return;
      const p = se(Z(l)), A = c.get.call(l), S = A[v - 1];
      if (S === p.groupSep || /\s/.test(S)) {
        h.preventDefault();
        const C = v - 2 >= 0 ? v - 2 : 0, R = A.slice(0, C) + A.slice(v);
        c.set.call(l, R), l.setSelectionRange(C, C), l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, l.addEventListener("keydown", this._onKeyDown), this._onPaste = function(h) {
      h.preventDefault();
      const v = (h.clipboardData || window.clipboardData).getData("text"), m = ui(v, Z(l));
      f.value = isNaN(m) ? NaN : m;
    }, l.addEventListener("paste", this._onPaste);
    const u = l.value;
    if (u !== "") {
      const h = parseFloat(u);
      if (!isNaN(h)) {
        const v = l.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(h), this._setDisplayRaw(nt(h, Z(l), { maxDecimals: v })), l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return l.form && (this._onFormReset = function() {
      setTimeout(function() {
        const h = l.defaultValue;
        if (h !== "") {
          const v = parseFloat(h);
          if (!isNaN(v)) {
            const m = l.getAttribute("data-ashlar-number-decimals");
            f._setHiddenRaw(v), f._setDisplayRaw(nt(v, Z(l), { maxDecimals: m })), l.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        f._setHiddenRaw(""), f._setDisplayRaw(""), l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, l.form.addEventListener("reset", this._onFormReset)), this;
  }
  s.prototype._initTextElement = function() {
    const l = this.dom;
    let f = l.getAttribute("data-ashlar-value"), g = l.getAttribute("data-ashlar-number");
    const u = g !== null && g !== "" && g !== "true", h = this._autoValue && f !== null && f === this._mirrorValue;
    h && (u || l.textContent !== this._formattedText) && (f = null);
    let v = null;
    const m = l.tagName === "DATA" ? l.getAttribute("value") : null;
    f !== null && f !== "" ? v = f : m !== null && m !== "" ? v = m : u ? v = g : v = l.textContent.trim();
    const p = parseFloat(v);
    if (isNaN(p))
      this._rawValue = null;
    else {
      if (this._rawValue = p, !l.hasAttribute("data-ashlar-value") || h) {
        const A = String(p);
        this._autoValue = !0, this._mirrorValue = A, l.getAttribute("data-ashlar-value") !== A && l.setAttribute("data-ashlar-value", A);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const l = this.dom.getAttribute("data-ashlar-number-decimals"), f = nt(this._rawValue, Z(this.dom), { maxDecimals: l });
      this._formattedText = f, this.dom.textContent !== f && (this.dom.textContent = f);
    }
  }, s.prototype._handleInput = function() {
    const l = this.dom, f = c.get.call(l);
    if (f === "") {
      this._setHiddenRaw(""), q(l, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (f === "-") {
      this._setHiddenRaw(""), q(l, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const g = l.selectionStart;
    let u = 0;
    for (let w = 0; w < g; w++)
      /[0-9]/.test(f[w]) && u++;
    const h = Z(l), v = se(h);
    let m = f, p = Rn(f, v.groupSep, v.decimalSep), A = parseFloat(p);
    if (isNaN(A)) {
      this._setHiddenRaw(""), q(l, "ashlar-number:input", { value: NaN, formatted: f });
      return;
    }
    const S = l.getAttribute("data-ashlar-number-decimals"), C = p.indexOf(".");
    if (S !== null && C !== -1) {
      const w = parseInt(S, 10), b = p.slice(C + 1);
      if (w === 0)
        p = p.slice(0, C), m = m.split(v.decimalSep)[0], A = parseFloat(p), this._setDisplayRaw(m);
      else if (b.length > w) {
        p = p.slice(0, C + 1 + w);
        const T = m.split(v.decimalSep);
        m = T[0] + v.decimalSep + T[1].slice(0, w), A = parseFloat(p), this._setDisplayRaw(m);
      }
    }
    const R = l.getAttribute("data-ashlar-number-max");
    if (R !== null && A > parseFloat(R)) {
      const w = parseFloat(R), b = nt(w, h, { maxDecimals: S });
      this._setDisplayRaw(b), this._setHiddenRaw(w), l.setSelectionRange(b.length, b.length), q(l, "ashlar-number:input", { value: w, formatted: b });
      return;
    }
    if (m.endsWith(v.decimalSep) || v.decimalSep !== "." && m.endsWith(".")) {
      this._setHiddenRaw(A), q(l, "ashlar-number:input", { value: A, formatted: m });
      return;
    }
    const y = p.indexOf(".");
    if (y !== -1 && p.slice(y + 1).endsWith("0")) {
      this._setHiddenRaw(A), q(l, "ashlar-number:input", { value: A, formatted: m });
      return;
    }
    let _;
    if (S !== null)
      _ = nt(A, h, { maxDecimals: S });
    else {
      const w = y !== -1 ? p.slice(y + 1).length : 0;
      _ = nt(A, h, { userDecimals: w });
    }
    this._setDisplayRaw(_);
    const E = ki(_, u);
    l.setSelectionRange(E, E), this._setHiddenRaw(A), q(l, "ashlar-number:input", { value: A, formatted: _ });
  }, s.prototype._setHiddenRaw = function(l) {
    this._hidden && c.set.call(this._hidden, String(l));
  }, s.prototype._setDisplayRaw = function(l) {
    this.isTextElement ? this.dom.textContent = String(l) : c.set.call(this.dom, String(l));
  }, s.prototype._displayFormatted = function(l) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const f = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(l, Z(this.dom), { maxDecimals: f }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const l = c.get.call(this._hidden);
      return l === "" ? NaN : parseFloat(l);
    },
    set: function(l) {
      const f = typeof l == "number" ? l : parseFloat(l);
      if (this.isTextElement) {
        isNaN(f) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = f, this.dom.setAttribute("data-ashlar-value", String(f)), this._formatTextContent());
        return;
      }
      if (isNaN(f)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(f);
      const g = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(f, Z(this.dom), { maxDecimals: g })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(s.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : c.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    this.dom[e] && (d.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(l) {
    const f = l[e];
    !f || !f.isTextElement || f._animating || l.textContent !== f._formattedText && (f._autoValue && l.removeAttribute("data-ashlar-value"), f._initTextElement());
  }
  z(t, e, s, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const mn = /^(short|medium|long)(\s+datetime)?$/, Ci = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function Li(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(mn) ? Ci[t.trim()] : null;
}
function Jt(t) {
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
  const c = [];
  for (let r = 0; r < 3; r++) {
    const l = parseInt(a[r], 10);
    if (isNaN(l)) return null;
    c.push(l);
  }
  let d, i, o;
  n === "." ? (d = c[0], i = c[1], o = c[2]) : n === "/" ? (i = c[0], d = c[1], o = c[2]) : a[0].length === 4 ? (o = c[0], i = c[1], d = c[2]) : (d = c[0], i = c[1], o = c[2]), o < 100 && (o += o < 50 ? 2e3 : 1900);
  const s = new Date(o, i - 1, d);
  return s.getFullYear() !== o || s.getMonth() !== i - 1 || s.getDate() !== d ? null : s;
}
function Ge(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const c = t.getDate(), d = t.getMonth(), i = t.getFullYear(), o = t.getHours(), s = t.getMinutes();
  let r, l;
  const f = (n || "").toLowerCase().split("-")[0];
  let g = !1;
  try {
    const v = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    g = !!(a && v !== f);
  } catch {
    g = !!a;
  }
  if (g && a && a.monthsLong)
    r = a.monthsLong[d];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(d + 1);
    }
  if (g && a && a.monthsShort)
    l = a.monthsShort[d];
  else
    try {
      l = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      l = String(d + 1);
    }
  const u = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: l,
    MM: String(d + 1).padStart(2, "0"),
    M: String(d + 1),
    dd: String(c).padStart(2, "0"),
    d: String(c),
    HH: String(o).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(h) {
    return u[h] !== void 0 ? u[h] : h;
  });
}
function pe(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const c = Li(e);
  if (c)
    try {
      const d = new Intl.DateTimeFormat(n, c), i = (n || "").toLowerCase().split("-")[0], o = d.resolvedOptions().locale.toLowerCase().split("-")[0];
      return a && o !== i ? Ge(t, "dd.MM.yyyy", n, a) : d.format(t);
    } catch {
      return Ge(t, "dd.MM.yyyy", n, a);
    }
  return Ge(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(u) {
    const h = u[e];
    if (h) {
      if (h.isTextElement)
        h._initTextElement();
      else if (h.value) {
        const v = at(h.value);
        v && h._displayFormatted(v);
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
  }, c = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(u, h, v) {
    q(u.dom, "ashlar-date:change", {
      value: h,
      formatted: u.dom.value,
      date: v
    }), u.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function i(u, h, v, m) {
    u._setHiddenRaw(h), c.set.call(u._picker, h), u._lastISO = h, m !== void 0 ? (u._isFormatting = !0, u.dom.value = m, u._isFormatting = !1) : v && u._displayFormatted(v), d(u, h, v);
  }
  function o(u) {
    u._setHiddenRaw(""), c.set.call(u._picker, ""), u._isFormatting = !0, u.dom.value = "", u._isFormatting = !1, u._lastISO = "", d(u, "", null);
  }
  const s = /* @__PURE__ */ new Set();
  let r = !1;
  function l() {
    $t(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      s.forEach(function(u) {
        if (u.isTextElement)
          u._formatTextContent();
        else if (u.value) {
          const h = at(u.value);
          h && u._displayFormatted(h);
        }
      });
    }));
  }
  function f(u) {
    if (u[e]) return u[e];
    u[e] = this, this.dom = u;
    const h = this;
    if (s.add(this), l(), u.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const v = u.value, m = u.name, p = u.parentNode;
    if (p) {
      const _ = p.querySelectorAll("[data-ashlar-date-dict]");
      for (let E = 0; E < _.length; E++) {
        const w = _[E].getAttribute("data-ashlar-date-dict");
        if (w) {
          const b = Tn(_[E], "data-ashlar-date-dict-key");
          b["months-long"] && (b.monthsLong = b["months-long"].split(",").map((T) => T.trim())), b["months-short"] && (b.monthsShort = b["months-short"].split(",").map((T) => T.trim())), Tr(w, b);
        }
      }
    }
    const A = document.createElement("span");
    A.setAttribute("data-ashlar-date-field", ""), u.parentNode.insertBefore(A, u), A.appendChild(u), this._wrapper = A;
    const S = document.createElement("input");
    S.type = "hidden", S.name = m, u.removeAttribute("name"), u.hasAttribute("data-ashlar-fill-as") && S.setAttribute("data-ashlar-fill-as", u.getAttribute("data-ashlar-fill-as")), u.insertAdjacentElement("afterend", S), this._hidden = S;
    const C = document.createElement("input");
    C.type = "date", C.tabIndex = -1, C.setAttribute("tabindex", "-1"), C.setAttribute("aria-hidden", "true"), C.setAttribute("aria-label", u.getAttribute("data-ashlar-date-label") || "Date picker"), C.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", C), this._picker = C, u.type = "text";
    const R = document.createElement("button");
    R.type = "button", R.setAttribute("aria-label", u.getAttribute("data-ashlar-date-label") || "Open date picker"), R.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', C.insertAdjacentElement("afterend", R), this._btn = R, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return c.get.call(S);
      },
      set: function(_) {
        if (c.set.call(S, _), _ && _ !== "") {
          const E = at(_);
          E && i(h, _, E);
        } else _ === "" && o(h);
      }
    }), An(u, c, {
      get: function() {
        return c.get.call(u);
      },
      set: function(_, E) {
        if (h._isFormatting) {
          E(_);
          return;
        }
        if (!_ || _ === "") {
          E(""), o(h);
          return;
        }
        const w = at(_) || Jt(_);
        if (w) {
          const b = Ht(w), T = u.getAttribute(t) || "", L = Z(u), k = Rt(L), x = pe(w, T, L, k);
          E(x), i(h, b, w, x);
        } else
          E(String(_)), o(h);
      }
    }), this._onPickerChange = function() {
      const _ = C.value;
      if (_) {
        const E = at(_);
        E && i(h, _, E);
      } else
        o(h);
    }, C.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const _ = h.dom.value.trim();
      if (_ === "") {
        h._lastISO !== "" && o(h);
        return;
      }
      if (h._lastISO) {
        const w = at(h._lastISO);
        if (w) {
          const b = h.dom.getAttribute(t) || "", T = Z(h.dom), L = Rt(T);
          if (_ === pe(w, b, T, L)) return;
        }
      }
      const E = Jt(_);
      if (E) {
        const w = Ht(E);
        i(h, w, E);
      } else if (h._lastISO) {
        const w = at(h._lastISO);
        w && h._displayFormatted(w);
      } else
        h.dom.value = "";
    }, u.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      h._openPicker();
    }, R.addEventListener("click", this._onBtnClick);
    const y = u.form;
    if (y && (this._form = y, this._onFormReset = function() {
      setTimeout(function() {
        const _ = h.dom.value;
        if (_) {
          const E = at(_) || Jt(_);
          if (E) {
            const w = Ht(E);
            i(h, w, E);
            return;
          }
        }
        o(h);
      }, 0);
    }, y.addEventListener("reset", this._onFormReset)), v && v !== "") {
      const _ = at(v);
      _ && i(h, v, _);
    }
    return this;
  }
  f.prototype._initTextElement = function() {
    const u = this.dom;
    let h = u.getAttribute("data-ashlar-value");
    const v = u.getAttribute("data-ashlar-date"), m = u.getAttribute("datetime");
    let p = null;
    m !== null && m !== "" ? p = m : v !== null && v !== "" && v !== "true" && !mn.test(v) && (p = v);
    const A = this._autoValue && h !== null && h === this._mirrorValue;
    A && (p !== null || u.textContent !== this._formattedText) && (h = null);
    let S = null;
    u.tagName === "TIME" && m !== null && m !== "" ? S = m : h !== null && h !== "" ? S = h : p !== null ? S = p : S = u.textContent.trim();
    const C = at(S) || Jt(S);
    if (C && !isNaN(C.getTime())) {
      const R = Ht(C);
      this._rawValue = R, u.tagName !== "TIME" && (!u.hasAttribute("data-ashlar-value") || A) && (this._autoValue = !0, this._mirrorValue = R, u.getAttribute("data-ashlar-value") !== R && u.setAttribute("data-ashlar-value", R)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, f.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const u = at(this._rawValue);
      if (u) {
        let v = this.dom.getAttribute("data-ashlar-date-format");
        if (!v) {
          const S = this.dom.getAttribute("data-ashlar-date");
          S && mn.test(S) && (v = S);
        }
        const m = Z(this.dom), p = Rt(m), A = pe(u, v || "medium", m, p);
        this._formattedText = A, this.dom.textContent !== A && (this.dom.textContent = A);
      }
    }
  }, f.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, f.prototype._setHiddenRaw = function(u) {
    c.set.call(this._hidden, u);
  }, f.prototype._displayFormatted = function(u) {
    const h = this.dom.getAttribute(t) || "", v = Z(this.dom), m = Rt(v);
    this._isFormatting = !0, this.dom.value = pe(u, h, v, m), this._isFormatting = !1;
  }, Object.defineProperty(f.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : c.get.call(this._hidden);
    },
    set: function(u) {
      if (this.isTextElement) {
        if (!u || u === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const v = at(u) || Jt(u);
        if (!v) return;
        const m = Ht(v);
        this._rawValue = m, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", m) : this.dom.setAttribute("data-ashlar-value", m), this._formatTextContent();
        return;
      }
      if (!u || u === "") {
        o(this);
        return;
      }
      const h = at(u);
      h && i(this, u, h);
    }
  }), Object.defineProperty(f.prototype, "date", {
    get: function() {
      const u = this.value;
      return u ? at(u) : null;
    },
    set: function(u) {
      if (!u || !(u instanceof Date) || isNaN(u.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ht(u);
    }
  }), Object.defineProperty(f.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), f.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (s.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const u = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", u && (this.dom.value = u), delete this.dom[e];
  };
  function g(u) {
    const h = u[e];
    !h || !h.isTextElement || u.textContent !== h._formattedText && (h._autoValue && u.removeAttribute("data-ashlar-value"), h._initTextElement());
  }
  z(t, e, f, "ashlar-date", {
    attributes: a,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: g
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: i, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: Ct, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = Y(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const o = history.pushState;
    history.pushState = function() {
      o.apply(history, arguments);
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
  function c(o) {
    return this.dom = o, X(this, o, a), this.activeClass = o.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  c.prototype.update = function() {
    if (!this.activeClass || G(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, l = d(r), f = [];
    for (const g of s) {
      const u = g.getAttribute("href");
      if (!u || u === "#" || u.startsWith("#") || u.startsWith("javascript:") || u.startsWith("mailto:") || u.startsWith("tel:")) {
        g.classList.remove(this.activeClass), g.removeAttribute("aria-current");
        continue;
      }
      if (g.hostname && g.hostname !== window.location.hostname) {
        g.classList.remove(this.activeClass), g.removeAttribute("aria-current");
        continue;
      }
      const h = d(u), v = h === l, m = !this.exact && h !== "/" && l.startsWith(h + "/");
      v || m ? (g.classList.add(this.activeClass), g.setAttribute("aria-current", "page"), f.push(g)) : (g.classList.remove(this.activeClass), g.removeAttribute("aria-current"));
    }
    q(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: f });
  }, c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const o = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    o !== -1 && history._ashlarNavCallbacks.splice(o, 1), delete this.dom[e];
  };
  function d(o) {
    try {
      return new URL(o, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return o.replace(/\/$/, "") || "/";
    }
  }
  function i(o, s) {
    const r = o[e];
    if (r) {
      if (s === t) {
        if (!o.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const l = r.activeClass, f = o.getAttribute(t) || "active";
        if (l !== f) {
          const g = o.querySelectorAll("a");
          for (const u of g)
            l && u.classList.remove(l);
          r.activeClass = f;
        }
      }
      r.update();
    }
  }
  z(t, e, c, "ashlar-nav", {
    attributes: n,
    onSubtreeChange: function(o) {
      o[e] && o[e].update();
    }
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._persistBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._persistBound = !0);
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(i, o) {
    const s = i.getAttribute("data-ashlar-persist"), r = s !== null && s !== "" ? s : i.id;
    return r ? i.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + o : "ashlar:" + r + ":" + o : (j('[ashlar-persist] Element requires id or data-ashlar-persist="key"', i), null);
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
  const c = /* @__PURE__ */ new Set();
  function d(i, o) {
    const s = window.Ashlar && window.Ashlar._attrRegistry, r = s && s.persist || [];
    let l = null;
    for (let h = 0; h < r.length; h++)
      if (r[h].selector === o) {
        l = r[h];
        break;
      }
    if (!l) return;
    const f = l.persist;
    if (c.has(f.attr) || (c.add(f.attr), Qt([f.attr], function(h, v) {
      if (!h.hasAttribute("data-ashlar-persist") || f.hashActive && f.hashActive(h)) return;
      const m = e(h, v);
      if (!m || !a()) return;
      const p = h.getAttribute(v);
      try {
        p === null ? localStorage.removeItem(m) : localStorage.setItem(m, p);
      } catch {
      }
    })), f.hashActive && f.hashActive(i)) return;
    const g = e(i, f.attr);
    if (!g || !a()) return;
    const u = localStorage.getItem(g);
    u !== null && i.setAttribute(f.attr, u);
  }
  Ba(d);
})();
function tr(t, e, n, a) {
  const c = (t || "").toLowerCase().trim();
  if (c) return c;
  if ((e || "").toUpperCase() !== "A") return "";
  const d = n || "";
  if (!d.startsWith("#")) return "";
  const i = d.slice(1);
  if (!i) return "";
  const o = i.split("&"), s = (a || "").toLowerCase().trim();
  if (s)
    for (const f of o) {
      const g = f.indexOf(":");
      if (g > 0 && f.slice(0, g).toLowerCase().trim() === s)
        return f.slice(g + 1).toLowerCase().trim();
    }
  const r = o[o.length - 1] || "", l = r.indexOf(":");
  return (l > 0 ? r.slice(l + 1) : r).toLowerCase().trim();
}
function er(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (d) => (d.tagName || "").toUpperCase() === "A" && (d.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, c = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !c ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!c,
    warning: null
  };
}
function nr(t, e, n) {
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
  const c = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: Ct, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, d = Y(c);
  function i(s) {
    return this.dom = s, X(this, s, d), this.activeKey = null, o.call(this), this;
  }
  function o() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const s = this.tabs.map((f) => ({
      tagName: f.tagName,
      href: f.getAttribute("href")
    })), r = er(s, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? j('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && j("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const f of this.tabs) {
      const g = tr(f.getAttribute("data-ashlar-tab"), f.tagName, f.getAttribute("href"), this.nsKey);
      g ? this.mapTabs[g] = f : j('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', f);
    }
    for (const f of this.panels) {
      const g = (f.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      g && (this.mapPanels[g] = f);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const l = this;
    this._clickHandlers = [];
    for (const f of this.tabs) {
      if (f[e + "Trigger"]) continue;
      const g = function(u) {
        const h = f.tagName === "A";
        if (!h && (u.ctrlKey || u.metaKey || u.button === 1)) return;
        const v = tr(f.getAttribute("data-ashlar-tab"), f.tagName, f.getAttribute("href"), l.nsKey);
        v && (h && !xn(u) || (l.hashEnabled ? lt(l.nsKey) === v ? l.dom.setAttribute("data-ashlar-tabs-active", v) : pt(l.nsKey, v) : l.dom.setAttribute("data-ashlar-tabs-active", v)));
      };
      f.addEventListener("click", g), f[e + "Trigger"] = g, l._clickHandlers.push({ el: f, handler: g });
    }
    if (this._onRequestSelect = function(f) {
      const g = f.detail && (f.detail.key || f.detail.tab);
      g && l.select(g);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!l.hashEnabled) return;
      const f = lt(l.nsKey);
      l.dom.setAttribute("data-ashlar-tabs-active", f !== null ? f : l.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const f = nr(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", f);
    }
  }
  i.prototype.select = function(s) {
    const r = (s + "").toLowerCase().trim();
    r && (this.hashEnabled ? lt(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : pt(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(s) {
    var l;
    if (s = nr(s, Object.keys(this.mapPanels), this.defaultKey), s === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && G(this.dom, "ashlar-tabs:before-change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && lt(this.nsKey) !== r && pt(this.nsKey, r));
      return;
    }
    this.activeKey = s;
    for (const f in this.mapTabs) {
      const g = this.mapTabs[f];
      f === s ? (g.hasAttribute("data-ashlar-active") || g.setAttribute("data-ashlar-active", ""), g.getAttribute("aria-selected") !== "true" && g.setAttribute("aria-selected", "true")) : (g.hasAttribute("data-ashlar-active") && g.removeAttribute("data-ashlar-active"), g.getAttribute("aria-selected") !== "false" && g.setAttribute("aria-selected", "false"));
    }
    for (const f in this.mapPanels) {
      const g = this.mapPanels[f], u = f === s;
      g.hidden !== !u && (g.hidden = !u), g.classList.contains("hidden") !== !u && g.classList.toggle("hidden", !u);
      const h = u ? "false" : "true";
      g.getAttribute("aria-hidden") !== h && g.setAttribute("aria-hidden", h);
    }
    if (this.autoFocus) {
      const f = (l = this.mapPanels[s]) == null ? void 0 : l.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      f && setTimeout(() => f.focus({ preventScroll: !0 }), 0);
    }
    q(this.dom, "ashlar-tabs:change", {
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
  }, z(t, e, i, "ashlar-tabs", {
    attributes: c,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(s) {
        const r = Array.from(s.querySelectorAll("[data-ashlar-tab]")).map(function(f) {
          return { tagName: f.tagName, href: f.getAttribute("href") };
        }), l = (s.getAttribute("data-ashlar-tabs-key") || s.id || "").toLowerCase().trim();
        return er(r, l).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", a = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-toggle": { effect: g, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, d = /* @__PURE__ */ new Set();
  let i = null;
  function o(u, h) {
    return h === "open" ? "open" : h === "close" || u === "open" ? "close" : "open";
  }
  function s() {
    i || (i = function(u) {
      if (Ot(u)) return;
      const h = u.target.closest("[" + n + "]");
      if (!h || bn(h)) return;
      const v = h.getAttribute(n);
      if (!v) return;
      const m = document.getElementById(v);
      if (!m || !m[e]) return;
      u.preventDefault();
      const p = h.getAttribute(a) || "toggle", A = m.getAttribute(t);
      m.setAttribute(t, o(A, p));
    }, document.addEventListener("click", i));
  }
  function r() {
    d.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function l(u, h) {
    if (!u || !u.id) return;
    const v = document.querySelectorAll(
      "[" + n + '="' + u.id + '"]'
    );
    for (let m = 0; m < v.length; m++)
      v[m].setAttribute("aria-expanded", h ? "true" : "false");
  }
  function f(u) {
    this.dom = u;
    const h = this;
    return this._onRequestOpen = function() {
      h.open();
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function() {
      h.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = u.getAttribute(t) === "open", this.isOpen && u.classList.add("open"), l(u, this.isOpen), d.add(this), s(), this;
  }
  f.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, f.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, f.prototype.toggle = function() {
    const u = this.dom.getAttribute(t);
    this.dom.setAttribute(t, o(u, "toggle"));
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), d.delete(this), delete this.dom[e], r());
  };
  function g(u) {
    const h = u[e];
    if (!h) return;
    const m = u.getAttribute(t) === "open";
    if (m !== h.isOpen)
      if (m) {
        if (G(u, "ashlar-toggle:before-open", { target: u }).defaultPrevented) {
          u.setAttribute(t, "close");
          return;
        }
        h.isOpen = !0, u.classList.add("open"), l(u, !0), q(u, "ashlar-toggle:open", { target: u });
      } else {
        if (G(u, "ashlar-toggle:before-close", { target: u }).defaultPrevented) {
          u.setAttribute(t, "open");
          return;
        }
        h.isOpen = !1, u.classList.remove("open"), l(u, !1), q(u, "ashlar-toggle:close", { target: u });
      }
  }
  z(t, e, f, "ashlar-toggle", {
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
  function a(c) {
    return this.dom = c, this._onToggleOpen = function(d) {
      if (!d.detail || !d.detail.target || d.detail.target.closest("[data-ashlar-accordion]") !== c) return;
      const i = c.querySelectorAll("[data-ashlar-toggle]");
      for (const o of i)
        o !== d.detail.target && o.closest("[data-ashlar-accordion]") === c && o.getAttribute("data-ashlar-toggle") === "open" && o.setAttribute("data-ashlar-toggle", "close");
      q(c, "ashlar-accordion:change", { target: d.detail.target });
    }, c.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, z(t, e, a, "ashlar-accordion", {
    attributes: n
  });
})();
const me = typeof Symbol == "function" ? Symbol.for("ashlar.floatingStack") : "__ashlarFloatingStack__", ee = "data-ashlar-floating-stacked", rr = { stack: [], escHandler: null };
function Ue() {
  if (typeof window > "u") return rr;
  try {
    return (!Object.prototype.hasOwnProperty.call(window, me) || !window[me]) && (window[me] = { stack: [], escHandler: null }), window[me];
  } catch {
    return rr;
  }
}
function ar() {
  if (typeof document > "u") return [];
  try {
    return Array.from(document.querySelectorAll("dialog:modal"));
  } catch {
    return [];
  }
}
function gn(t, e) {
  return !e || !t ? !1 : typeof t.composedPath == "function" ? t.composedPath().indexOf(e) !== -1 : typeof e.contains == "function" && e.contains(t.target);
}
function On(t, e) {
  if (!t || !e || !gn(e, t)) return !1;
  if (e.target !== t || !e.isTrusted || !(e.detail > 0)) return !0;
  const n = t.getBoundingClientRect();
  return e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
}
function ma(t) {
  if (!t) return [];
  const e = Ue(), n = /* @__PURE__ */ new Set([t]), a = [t];
  for (; a.length > 0; ) {
    const c = a.shift();
    for (let d = 0; d < e.stack.length; d++) {
      const i = e.stack[d];
      if (n.has(i)) continue;
      const o = typeof i.getTrigger == "function" ? i.getTrigger() : null;
      !!(c.panel && i.panel && c.panel.contains && c.panel.contains(i.panel) || c.host && i.host && c.host.contains && c.host.contains(i.host) || o && (c.panel && c.panel.contains && c.panel.contains(o) || c.host && c.host.contains && c.host.contains(o))) && (n.add(i), a.push(i));
    }
  }
  return n.delete(t), n.size === 0 ? [] : e.stack.filter(function(c) {
    return n.has(c);
  });
}
function ga(t, e) {
  const n = ma(t);
  for (let a = 0; a < n.length; a++) {
    const c = n[a];
    if (On(c.panel, e)) return !0;
    const d = typeof c.getTrigger == "function" ? c.getTrigger() : null;
    if (d && gn(e, d) || c.host && c.host !== c.panel && e.target !== c.panel && gn(e, c.host)) return !0;
  }
  return !1;
}
function _a(t) {
  const e = ma(t);
  for (let n = e.length - 1; n >= 0; n--)
    typeof e[n].onAncestorClose == "function" && e[n].onAncestorClose();
}
function ya() {
  const t = Ue();
  let e = 0;
  for (let n = 0; n < t.stack.length; n++) {
    const a = t.stack[n] && t.stack[n].panel;
    !a || !a.isConnected || (e === 0 ? a.hasAttribute(ee) && a.removeAttribute(ee) : a.hasAttribute(ee) || a.setAttribute(ee, ""), e++);
  }
}
function ba(t) {
  if (!t) return;
  const e = Ue();
  t.modalsAtOpen = new Set(ar());
  const n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), e.stack.push(t), ya(), !e.escHandler && typeof document < "u" && (e.escHandler = function(a) {
    if (a.key !== "Escape" || a.defaultPrevented || a.isComposing || e.stack.length === 0) return;
    const c = e.stack[e.stack.length - 1];
    ar().some(function(o) {
      return !(c.modalsAtOpen && c.modalsAtOpen.has(o));
    }) || (a.preventDefault(), typeof c.onEscape == "function" && c.onEscape());
  }, document.addEventListener("keydown", e.escHandler));
}
function qe(t) {
  const e = Ue(), n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), t && t.panel && typeof t.panel.removeAttribute == "function" && t.panel.removeAttribute(ee), ya(), e.stack.length === 0 && e.escHandler && typeof document < "u" && (document.removeEventListener("keydown", e.escHandler), e.escHandler = null);
}
(function() {
  const t = "data-ashlar-dropdown", e = "ashlarDropdown", n = "bottom-end";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-dropdown": { type: "marker", description: "Initializes the dropdown container" },
    "data-ashlar-dropdown-position": { prop: "position", type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: n, description: "Preferred positioning anchor" },
    "data-ashlar-dropdown-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-dropdown-menu": { type: "marker", description: "Dropdown menu element containing items" },
    "data-ashlar-floating-stacked": { type: "marker", description: "Runtime marker applied to stacked floating overlays to suppress duplicate top-layer backdrops" }
  }, c = Y(a);
  function d(i) {
    this.dom = i, X(this, i, c), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const o = this;
    return this._overlayEntry = this.toggleEl ? {
      panel: this.toggleEl,
      host: i,
      getTrigger: function() {
        return o.triggerBtn;
      },
      onEscape: function() {
        o.toggleEl && o.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (o._dismissReason = "escape", o.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          o.toggleEl && o.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (o._dismissReason = null);
        }));
      },
      onAncestorClose: function() {
        o.toggleEl && o.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (o._dismissReason = "ancestor", o.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          o.toggleEl && o.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (o._dismissReason = null);
        }));
      }
    } : null, this._onRequestOpen = function() {
      o.toggleEl && o.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      o.toggleEl && o.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (o.toggleEl) {
        const s = o.toggleEl.getAttribute("data-ashlar-toggle");
        o.toggleEl.setAttribute("data-ashlar-toggle", s === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(s) {
      const r = o.toggleEl && o.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (s.key === "Tab") {
        r && (o.triggerBtn && o.triggerBtn.focus(), o.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const l = o._getMenuItems().filter(ft);
      if (l.length === 0) return;
      if (!r && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        s.preventDefault(), o.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const g = o._getMenuItems().filter(ft);
          g.length > 0 && o._focusItem(g, s.key === "ArrowDown" ? 0 : g.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const f = l.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const g = f < l.length - 1 ? f + 1 : 0;
        o._focusItem(l, g);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const g = f > 0 ? f - 1 : l.length - 1;
        o._focusItem(l, g);
      } else s.key === "Home" ? (s.preventDefault(), o._focusItem(l, 0)) : s.key === "End" && (s.preventDefault(), o._focusItem(l, l.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onNativeToggle = function(s) {
      s.target === o.toggleEl && s.newState === "closed" && o.toggleEl.getAttribute("data-ashlar-toggle") === "open" && o.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== o.toggleEl || (o._dismissReason = null, o.triggerBtn && o.triggerBtn.setAttribute("aria-expanded", "true"), typeof o.toggleEl.showPopover == "function" && o.toggleEl.isConnected && !o.toggleEl.matches(":popover-open") && o.toggleEl.showPopover(), o._initMenuAria(), o._reposition(), o._addOutsideClickListener(), o._addScrollRepositionListener(), o._addResizeCloseListener(), ba(o._overlayEntry), q(i, "ashlar-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      if (!s.detail || s.detail.target !== o.toggleEl) return;
      const r = o._dismissReason;
      o._dismissReason = null;
      const l = typeof document < "u" ? document.activeElement : null;
      _a(o._overlayEntry);
      const f = !!(l && (o.toggleEl && o.toggleEl.contains(l) || l === document.body));
      o.triggerBtn && o.triggerBtn.setAttribute("aria-expanded", "false"), o._removeOutsideClickListener(), o._removeScrollRepositionListener(), o._removeResizeCloseListener(), o.toggleEl.style.top = "", o.toggleEl.style.left = "", o.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof o.toggleEl.hidePopover == "function" && o.toggleEl.matches(":popover-open") && o.toggleEl.hidePopover(), qe(o._overlayEntry), !o._destroying && r !== "outside" && r !== "ancestor" && r !== "resize" && (r === "escape" || f) && o.triggerBtn && o.triggerBtn.isConnected && ft(o.triggerBtn) && o.triggerBtn.focus(), q(i, "ashlar-dropdown:close", { target: s.detail.target });
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.addEventListener("toggle", this._onNativeToggle)), this;
  }
  d.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const s of i)
      s.closest("[data-ashlar-dropdown-menu]") === this.toggleEl && !s.closest("[data-ashlar-popover]") && s.setAttribute("role", "none");
    const o = this._getMenuItems();
    for (let s = 0; s < o.length; s++)
      o[s].setAttribute("role", "menuitem"), o[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, d.prototype._getMenuItems = function() {
    if (!this.toggleEl) return [];
    const i = this.toggleEl;
    return Array.from(i.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')).filter(function(o) {
      return o.closest("[data-ashlar-dropdown-menu]") === i && !o.closest("[data-ashlar-popover]");
    });
  }, d.prototype._focusItem = function(i, o) {
    for (let s = 0; s < i.length; s++)
      i[s].setAttribute("tabindex", s === o ? "0" : "-1");
    i[o] && i[o].focus();
  }, d.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), o = dn(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, l = xe(i, o, r, s), f = l.top + "px", g = l.left + "px";
    this.toggleEl.style.top !== f && (this.toggleEl.style.top = f), this.toggleEl.style.left !== g && (this.toggleEl.style.left = g), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== l.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", l.placement);
  }, d.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(o) {
      i.dom.contains(o.target) && o.target !== i.toggleEl && !(i.toggleEl && i.toggleEl.contains(o.target)) || On(i.toggleEl, o) || ga(i._overlayEntry, o) || i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "outside", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = null);
      }));
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0);
  }, d.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, d.prototype._addScrollRepositionListener = function() {
    const i = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      i._scrollRepositionRaf || (i._scrollRepositionRaf = requestAnimationFrame(function() {
        i._scrollRepositionRaf = null, i._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, d.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, d.prototype._addResizeCloseListener = function() {
    const i = this;
    this._boundResizeClose = function() {
      i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "resize", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = null);
      }));
    }, window.addEventListener("resize", this._boundResizeClose);
  }, d.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1);
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this._overlayEntry && qe(this._overlayEntry), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.removeEventListener("toggle", this._onNativeToggle)), delete this.dom[e]);
  }, z(t, e, d, "ashlar-dropdown", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", a = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: o, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-floating-stacked": { type: "marker", description: "Runtime marker applied to stacked floating overlays to suppress duplicate top-layer backdrops" }
  };
  function d(s) {
    this.dom = s, this.isOpen = s.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null, this._dismissReason = null, this._destroying = !1;
    const r = this;
    return this._overlayEntry = {
      panel: s,
      host: s,
      getTrigger: function() {
        return r.trigger;
      },
      onEscape: function() {
        r._dismissReason = "escape", r.close();
      },
      onAncestorClose: function() {
        r._dismissReason = "ancestor", r.close();
      }
    }, this._onRequestOpen = function(l) {
      const f = l.detail && l.detail.trigger ? l.detail.trigger : null;
      r.open(f);
    }, this._onRequestClose = function() {
      r.close();
    }, this._onRequestToggle = function(l) {
      const f = l.detail && l.detail.trigger ? l.detail.trigger : null;
      r.toggle(f);
    }, this._onNativeToggle = function(l) {
      l.target === r.dom && l.newState === "closed" && r.isOpen && (r._applyClose(), r.dom.setAttribute(t, "closed"));
    }, s.addEventListener("ashlar-popover:request-open", this._onRequestOpen), s.addEventListener("ashlar-popover:request-close", this._onRequestClose), s.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), s.addEventListener("toggle", this._onNativeToggle), s.hasAttribute("tabindex") || s.setAttribute("tabindex", "-1"), s.hasAttribute("role") || s.setAttribute("role", "dialog"), s.hasAttribute("popover") || s.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  d.prototype.open = function(s) {
    this.isOpen || (this.trigger = s || null, this.dom.setAttribute(t, "open"));
  }, d.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, d.prototype.toggle = function(s) {
    this.isOpen ? this.close() : this.open(s);
  }, d.prototype._applyOpen = function(s) {
    this.isOpen = !0, this._dismissReason = null, s && (this.trigger = s), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.isConnected && !this.dom.matches(":popover-open") && this.dom.showPopover();
    const r = dn(this.dom);
    if (this.trigger) {
      const u = this.trigger.getBoundingClientRect(), h = this.dom.getAttribute(a) || "bottom", v = xe(u, r, h, 8);
      this.dom.style.top = v.top + "px", this.dom.style.left = v.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", v.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const l = this, f = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), g = Array.prototype.find.call(f, function(u) {
      return u.closest("[data-ashlar-popover]") === l.dom && ft(u);
    });
    g ? g.focus() : this.dom.focus(), this._boundDocClick = function(u) {
      On(l.dom, u) || l.trigger && l.trigger.contains(u.target) || ga(l._overlayEntry, u) || (l._dismissReason = "outside", l.close());
    }, l._docClickTimeout = setTimeout(function() {
      l._docClickTimeout = null, document.addEventListener("click", l._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!l.trigger || !document.contains(l.dom)) return;
      const u = l.trigger.getBoundingClientRect(), h = dn(l.dom), v = l.dom.getAttribute(a) || "bottom", m = xe(u, h, v, 8), p = m.top + "px", A = m.left + "px";
      l.dom.style.top !== p && (l.dom.style.top = p), l.dom.style.left !== A && (l.dom.style.left = A), l.dom.getAttribute("data-ashlar-popover-placement") !== m.placement && l.dom.setAttribute("data-ashlar-popover-placement", m.placement);
    }, this._boundReposition = function() {
      l._repositionRaf || (l._repositionRaf = requestAnimationFrame(function() {
        l._repositionRaf = null, l._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), ba(this._overlayEntry), q(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, d.prototype._applyClose = function() {
    const s = this._dismissReason;
    this._dismissReason = null;
    const r = typeof document < "u" ? document.activeElement : null;
    this.isOpen = !1, _a(this._overlayEntry), this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false");
    const l = !!(r && (this.dom.contains(r) || r === document.body));
    typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover(), qe(this._overlayEntry), !this._destroying && s !== "outside" && s !== "ancestor" && (s === "escape" || l) && (this.trigger && this.trigger.isConnected && ft(this.trigger) ? this.trigger.focus() : this._previousFocus && this._previousFocus.isConnected && ft(this._previousFocus) && this._previousFocus.focus()), this._previousFocus = null, q(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen ? this._applyClose() : qe(this._overlayEntry), delete this.dom[e]);
  };
  function i(s) {
    this.dom = s;
    const r = s.getAttribute(n);
    return s.setAttribute("aria-haspopup", "dialog"), s.setAttribute("aria-expanded", "false"), s.setAttribute("aria-controls", r), this._onClick = function(l) {
      if (l.ctrlKey || l.metaKey || l.button === 1) return;
      l.preventDefault();
      const f = document.getElementById(r);
      if (!f) return;
      f[e] && (f[e].trigger = s);
      const g = f.getAttribute(t);
      f.setAttribute(t, g === "open" ? "closed" : "open");
    }, s.addEventListener("click", this._onClick), this;
  }
  i.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function o(s) {
    const r = s[e];
    if (!r) return;
    const f = s.getAttribute(t) === "open";
    if (f !== r.isOpen)
      if (f) {
        if (G(s, "ashlar-popover:before-open", {
          popoverId: s.id,
          target: s,
          trigger: r.trigger
        }).defaultPrevented) {
          s.setAttribute(t, "closed");
          return;
        }
        r._applyOpen(r.trigger);
      } else {
        if (G(s, "ashlar-popover:before-close", {
          popoverId: s.id,
          target: s,
          trigger: r.trigger
        }).defaultPrevented) {
          r._dismissReason = null, s.setAttribute(t, "open");
          return;
        }
        r._applyClose();
      }
  }
  z(t, e, d, "ashlar-popover", {
    attributes: c
  }), z(n, e + "Trigger", i, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", c = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const d = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, o = null, s = null, r = null, l = null, f = null, g = null;
  function u() {
    return o && o.parentNode || (o = document.getElementById(c), o || (o = document.createElement("div"), o.id = c, document.body.appendChild(o)), o.hasAttribute("popover") || o.setAttribute("popover", "manual")), o;
  }
  function h() {
    g || (g = function(S) {
      S.key === "Escape" && p();
    }, document.addEventListener("keydown", g));
  }
  function v() {
    g && (document.removeEventListener("keydown", g), g = null);
  }
  function m(S) {
    if (r === S) return;
    p();
    const C = S.getAttribute(e) || S.getAttribute("title");
    if (!C) return;
    u(), typeof o.showPopover == "function" && o.showPopover(), S.hasAttribute("title") && (l = S.getAttribute("title"), S.removeAttribute("title"));
    const R = S.getAttribute("aria-describedby");
    R ? f = R : f = null;
    const y = document.createElement("div");
    y.className = "ashlar-tooltip", y.textContent = C, S[a + "Uid"] || (i += 1, S[a + "Uid"] = "ashlar-tooltip-" + i), y.id = S[a + "Uid"], o.appendChild(y);
    const _ = y.offsetWidth, E = y.offsetHeight, w = S.getBoundingClientRect(), b = S.getAttribute(n) || "top", T = xe(w, { width: _, height: E }, b, 6);
    y.style.top = T.top + "px", y.style.left = T.left + "px", y.setAttribute("data-ashlar-tooltip-placement", T.placement), f ? S.setAttribute("aria-describedby", f + " " + y.id) : S.setAttribute("aria-describedby", y.id), s = y, r = S, h();
  }
  function p() {
    if (!s) {
      v();
      return;
    }
    r && (f !== null ? r.setAttribute("aria-describedby", f) : r.removeAttribute("aria-describedby"), f = null, l !== null && r.setAttribute("title", l)), l = null, s.parentNode && s.parentNode.removeChild(s), s = null, r = null, o && typeof o.hidePopover == "function" && o.matches(":popover-open") && o.hidePopover(), v();
  }
  function A(S) {
    return this.dom = S, S.hasAttribute("data-ashlar-tooltip-enhanced") || (S.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      m(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && p();
    }, this._onFocus = function() {
      m(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && p();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  A.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && p(), this._addedEnhancedAttr && S.removeAttribute("data-ashlar-tooltip-enhanced"), delete S[a], delete S[a + "Uid"];
  }, z(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    a,
    A,
    "ashlar-tooltip",
    {
      attributes: d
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
  }, c = Y(a);
  function d(m) {
    if (!(!m || !(m instanceof HTMLElement)) && (m.hasAttribute("popover") || m.setAttribute("popover", "manual"), typeof m.showPopover == "function")) {
      if (m.matches(":popover-open"))
        try {
          m.hidePopover();
        } catch {
        }
      try {
        m.showPopover();
      } catch {
      }
    }
  }
  function i(m) {
    if (!m || !(m instanceof HTMLElement)) return;
    if (m.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof m.hidePopover == "function" && m.matches(":popover-open"))
      try {
        m.hidePopover();
      } catch {
      }
  }
  function o(m) {
    this.dom = m, X(this, m, c);
    const p = Array.from(m.querySelectorAll("[data-ashlar-toast-item]"));
    for (; p.length > this.max; ) m.removeChild(p.shift());
    for (const A of p) u(A, this);
    return p.length > 0 && d(m), this;
  }
  o.prototype.enqueue = function(m) {
    if (!m) return;
    const p = s(m, this.dom);
    if (!p) return;
    const A = Number.isFinite(m.timeout) ? m.timeout : this.timeoutDefault;
    l(this, p), A > 0 && (p._timer = setTimeout(() => f(p), A));
  }, o.prototype.clear = function() {
    for (const m of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      f(m);
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        f(m);
      i(this.dom), delete this.dom[e];
    }
  };
  function s(m, p) {
    const A = ((m.type || "") + "").trim().toLowerCase(), S = rt(p, n, "ashlar-toast");
    if (!S)
      return j('[ashlar-toast] Template "' + n + '" not found'), null;
    it(S, {
      type: A,
      title: m.title,
      message: typeof m.message == "string" ? m.message : void 0
    });
    const C = S.firstElementChild;
    if (!C) return null;
    C.hasAttribute("data-ashlar-toast-item") || C.setAttribute("data-ashlar-toast-item", ""), C.classList.add("ashlar-enter");
    const R = C.querySelector('[data-ashlar-field="message"]');
    R && r(R, m);
    const y = C.querySelector("[data-ashlar-toast-close]");
    return y && y.addEventListener("click", function() {
      f(C);
    }), C;
  }
  function r(m, p) {
    if (Array.isArray(p.message)) {
      const A = document.createElement("ul");
      for (const S of p.message) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      m.appendChild(A);
    }
    if (p.data && p.data.errors) {
      const A = document.createElement("ul");
      for (const S of Object.values(p.data.errors).flat()) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      m.appendChild(A);
    }
  }
  function l(m, p) {
    const A = Array.from(m.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; A.length >= m.max && A.length > 0; ) m.dom.removeChild(A.shift());
    m.dom.appendChild(p), d(m.dom), requestAnimationFrame(() => p.classList.remove("ashlar-enter"));
  }
  function f(m) {
    if (!m || !m.parentNode) return;
    const p = m.parentNode;
    clearTimeout(m._timer), m.classList.remove("ashlar-enter"), m.classList.add("ashlar-out"), setTimeout(() => {
      m.parentNode && (m.parentNode.removeChild(m), i(p));
    }, 200);
  }
  function g(m) {
    let p = m && m.container;
    return typeof p == "string" && (p = document.querySelector(p)), p instanceof HTMLElement || (p = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), p || null;
  }
  function u(m, p) {
    if (m._ashlarToastHydrated) return;
    m._ashlarToastHydrated = !0;
    const A = m.querySelector("[data-ashlar-toast-close]");
    A && A.addEventListener("click", function() {
      f(m);
    });
    const S = +(m.getAttribute("data-ashlar-toast-timeout") ?? p.timeoutDefault);
    S > 0 && (m._timer = setTimeout(function() {
      f(m);
    }, S));
  }
  function h(m) {
    const p = m.detail || {}, A = g(p);
    if (!A) {
      j("[ashlar-toast] No toast container found");
      return;
    }
    (A[e] || (A[e] = new o(A))).enqueue(p);
  }
  function v(m) {
    const p = m && m.detail || {};
    if (p.container) {
      const A = g(p);
      A && (A[e] || (A[e] = new o(A))).clear();
    } else {
      const A = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(A))
        (S[e] || (S[e] = new o(S))).clear();
    }
  }
  gt(function() {
    window.addEventListener("ashlar-toast:enqueue", h), window.addEventListener("ashlar-toast:clear", v), window.addEventListener("ashlar-modal:open", function() {
      const m = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const p of Array.from(m))
        p.querySelectorAll("[data-ashlar-toast-item]").length > 0 && d(p);
    });
  }, "ashlar-toast"), z(t, e, o, "ashlar-toast", {
    attributes: a
  });
})();
function xi(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function va(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function Ri(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = va(t.name), a = String(t.type || "").toLowerCase();
  return e.some((c) => {
    if (c.includes("/")) {
      if (c.endsWith("/*")) {
        const d = c.slice(0, -1);
        return a.startsWith(d);
      }
      return a === c;
    }
    return n === c;
  });
}
function qi(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, c = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], d = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(d, c.length - 1), o = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(o) + " " + c[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-upload": { prop: "uploadUrl", read: Q, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: Q, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Gt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Gt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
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
  }, d = Y(c);
  function i(r, l, f) {
    return qi(r, l, f);
  }
  function o() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function s(r) {
    this.dom = r, X(this, r, d), this.dict = Tn(r, "data-ashlar-upload-dict"), this.locale = Z(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || j('[ashlar-upload] Missing <input type="file"> in container:', r);
    const l = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = xi(l), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const l = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let g = 0; g < l.length; g++) {
      const u = l[g], h = u.getAttribute("data-ashlar-upload-id"), v = "file-" + ++r.fileIdCounter;
      u.setAttribute("data-ashlar-upload-local-id", v);
      const m = u.querySelector('[data-ashlar-field="name"]'), p = u.querySelector('[data-ashlar-field="sizeText"]'), A = u.getAttribute("data-ashlar-upload-size"), S = A ? parseInt(A, 10) : null;
      r.uploadedFiles.set(v, {
        serverId: h || null,
        name: m ? m.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : p ? p.textContent.trim() : ""
      });
    }
    const f = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < f.length; g++) {
      const u = f[g];
      if (u.name === r.idsFieldName && u.value && !Array.from(r.uploadedFiles.values()).some(function(v) {
        return String(v.serverId) === String(u.value);
      })) {
        const v = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(v, {
          serverId: u.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const r = this, l = this.dom.querySelectorAll('input[type="hidden"]');
    for (let f = 0; f < l.length; f++)
      l[f].name === r.idsFieldName && l[f].remove();
    for (const [, f] of this.uploadedFiles)
      if (f.serverId) {
        const g = document.createElement("input");
        g.type = "hidden", g.name = r.idsFieldName, g.value = f.serverId, r.dom.appendChild(g);
      }
  }, s.prototype._bindEvents = function() {
    const r = this;
    this._onZoneClick = function(l) {
      r.zone === r.dom && l.target.closest("[data-ashlar-upload-list], [data-ashlar-upload-action], input, button, a") || r.input && l.target !== r.input && r.input.click();
    }, this._onInputChange = function() {
      r.input && r.input.files && (r.upload(r.input.files), r.input.value = "");
    }, this._onDragEnter = function(l) {
      l.preventDefault(), l.stopPropagation(), r._dragDepth++, r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragOver = function(l) {
      l.preventDefault(), l.stopPropagation(), r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragLeave = function(l) {
      l.preventDefault(), l.stopPropagation(), r._dragDepth--, r._dragDepth <= 0 && (r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"));
    }, this._onDrop = function(l) {
      l.preventDefault(), l.stopPropagation(), r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"), l.dataTransfer && l.dataTransfer.files && r.upload(l.dataTransfer.files);
    }, this._onListClick = function(l) {
      const f = l.target.closest('[data-ashlar-upload-action="remove"]');
      if (!f || !r.list || !r.list.contains(f) || f.disabled) return;
      const g = f.closest("[data-ashlar-upload-item]");
      if (g) {
        const u = g.getAttribute("data-ashlar-upload-local-id");
        u && r.remove(u);
      }
    }, this._onRequestUpload = function(l) {
      l.detail && l.detail.files && r.upload(l.detail.files);
    }, this._onRequestRemove = function(l) {
      if (l.detail) {
        const f = l.detail.localId !== void 0 ? l.detail.localId : l.detail.serverId;
        f !== void 0 && r.remove(f);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(r) {
    const l = this, f = Array.from(r);
    for (let g = 0; g < f.length; g++) {
      const u = f[g];
      if (l.maxFiles > 0 && l.uploadedFiles.size >= l.maxFiles) {
        q(l.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "max-files"
        });
        continue;
      }
      if (!Ri(u, l.allowedExts)) {
        q(l.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "accept"
        });
        continue;
      }
      if (l.maxSize > 0 && u.size > l.maxSize) {
        q(l.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "max-size"
        });
        continue;
      }
      G(l.dom, "ashlar-upload:before-upload", { file: u }).defaultPrevented || l._uploadSingleFile(u);
    }
  }, s.prototype._uploadSingleFile = function(r) {
    const l = this, f = "file-" + ++l.fileIdCounter, g = va(r.name);
    let u = null;
    if (this.list) {
      const A = rt(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (A && (u = A.firstElementChild, u)) {
        u.setAttribute("data-ashlar-upload-item", ""), u.setAttribute("data-ashlar-upload-local-id", f), u.setAttribute("data-ashlar-upload-ext", g), u.setAttribute("data-ashlar-upload-state", "uploading"), it(u, {
          name: r.name,
          sizeText: "0%",
          removeLabel: l.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = u.querySelector('[data-ashlar-upload-action="remove"]');
        S && (S.disabled = !0);
        const C = u.querySelector("[data-ashlar-progress]");
        C && C.setAttribute("data-ashlar-progress", "0"), l.list.appendChild(u);
      }
    }
    const h = new FormData();
    h.append(l.fileFieldName, r);
    const v = this.dom.querySelectorAll("input, select, textarea");
    for (let A = 0; A < v.length; A++) {
      const S = v[A];
      !S.name || S.name === l.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || h.append(S.name, S.value);
    }
    const m = new XMLHttpRequest();
    l.uploadedFiles.set(f, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: m
    }), m.upload.addEventListener("progress", function(A) {
      if (A.lengthComputable) {
        const S = Math.round(A.loaded / A.total * 100);
        if (u) {
          const C = u.querySelector("[data-ashlar-progress]");
          C && C.setAttribute("data-ashlar-progress", String(S)), it(u, { sizeText: S + "%" });
        }
        q(l.dom, "ashlar-upload:progress", {
          localId: f,
          file: r,
          percent: S,
          loaded: A.loaded,
          total: A.total
        });
      }
    }), m.addEventListener("load", function() {
      const A = l.uploadedFiles.get(f);
      if (A && delete A.xhr, m.status >= 200 && m.status < 300) {
        let S;
        try {
          S = JSON.parse(m.responseText);
        } catch (R) {
          p(l.dict.error || "Error", m.status, R);
          return;
        }
        const C = S.id || S.serverId;
        if (u) {
          u.removeAttribute("data-ashlar-upload-state"), C && u.setAttribute("data-ashlar-upload-id", String(C)), it(u, {
            sizeText: i(S.size || r.size, l.locale, l.dict),
            uploading: !1
          });
          const R = u.querySelector('[data-ashlar-upload-action="remove"]');
          R && (R.disabled = !1);
        }
        A && (A.serverId = C, A.size = S.size || r.size, A.name = S.name || r.name), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:uploaded", {
          localId: f,
          serverId: C,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(m.responseText).message || "";
        } catch {
        }
        p(S, m.status, null);
      }
    }), m.addEventListener("error", function() {
      const A = l.uploadedFiles.get(f);
      A && delete A.xhr, p("", 0, null);
    });
    function p(A, S, C) {
      if (u) {
        u.setAttribute("data-ashlar-upload-state", "error"), it(u, {
          sizeText: l.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const R = u.querySelector('[data-ashlar-upload-action="remove"]');
        R && (R.disabled = !1);
      }
      q(l.dom, "ashlar-upload:error", {
        file: r,
        message: A,
        status: S,
        error: C
      });
    }
    l.uploadUrl ? (m.open("POST", l.uploadUrl), m.setRequestHeader("X-CSRF-TOKEN", o()), m.setRequestHeader("X-Requested-With", "XMLHttpRequest"), m.setRequestHeader("Accept", "application/json"), m.send(h)) : j("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, s.prototype.remove = function(r) {
    const l = this;
    let f = null, g = null;
    if (l.uploadedFiles.has(r))
      f = r, g = l.uploadedFiles.get(r);
    else
      for (const [m, p] of l.uploadedFiles)
        if (String(p.serverId) === String(r)) {
          f = m, g = p;
          break;
        }
    if (!f || !g || G(l.dom, "ashlar-upload:before-remove", {
      localId: f,
      serverId: g.serverId
    }).defaultPrevented) return;
    const h = l.list ? l.list.querySelector('[data-ashlar-upload-local-id="' + f + '"]') : null;
    if (g.xhr && typeof g.xhr.abort == "function" && g.xhr.abort(), !g.serverId) {
      h && h.remove(), l.uploadedFiles.delete(f), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:removed", { localId: f, serverId: null });
      return;
    }
    let v = null;
    if (l.deleteUrlPattern ? v = l.deleteUrlPattern.replace("{id}", encodeURIComponent(g.serverId)) : l.uploadUrl && l.uploadUrl.includes("{id}") && (v = l.uploadUrl.replace("{id}", encodeURIComponent(g.serverId))), !v) {
      h && h.remove(), l.uploadedFiles.delete(f), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:removed", { localId: f, serverId: g.serverId });
      return;
    }
    h && (h.setAttribute("data-ashlar-upload-state", "deleting"), it(h, { deleting: !0 })), fetch(v, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": o(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(m) {
      m.ok ? (h && h.remove(), l.uploadedFiles.delete(f), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:removed", {
        localId: f,
        serverId: g.serverId
      })) : (h && (h.removeAttribute("data-ashlar-upload-state"), it(h, { deleting: !1 })), q(l.dom, "ashlar-upload:error", {
        file: g,
        message: "",
        status: m.status
      }));
    }).catch(function(m) {
      h && (h.removeAttribute("data-ashlar-upload-state"), it(h, { deleting: !1 })), q(l.dom, "ashlar-upload:error", {
        file: g,
        message: "",
        status: 0,
        error: m
      });
    });
  }, s.prototype.clear = function() {
    const r = this;
    if (!G(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, f] of this.uploadedFiles)
        if (f.xhr && typeof f.xhr.abort == "function" && f.xhr.abort(), f.serverId) {
          let g = null;
          r.deleteUrlPattern ? g = r.deleteUrlPattern.replace("{id}", encodeURIComponent(f.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (g = r.uploadUrl.replace("{id}", encodeURIComponent(f.serverId))), g && fetch(g, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": o(),
              "X-Requested-With": "XMLHttpRequest",
              Accept: "application/json"
            }
          }).catch(function() {
          });
        }
      r.uploadedFiles.clear(), r.list && (r.list.innerHTML = ""), r._syncHiddenInputs(), q(r.dom, "ashlar-upload:cleared", {});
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
  }, z(t, e, s, "ashlar-upload", {
    attributes: c
  });
})();
function wa(t, e) {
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
function Aa(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const c = n.length;
    for (let d = 0; d < c; d++)
      a += String.fromCharCode(n[d]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Ea(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), a = new Uint8Array(n.length);
      for (let c = 0; c < n.length; c++)
        a[c] = n.charCodeAt(c);
      return new TextDecoder().decode(a);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Sa(t, e) {
  const n = String(e || "ashlar-ashlar");
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const c = a.length || 1, d = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    d[i] = t[i] ^ a[i % c];
  return d;
}
function Ta(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const c = Sa(a, e);
  let d = "";
  for (let i = 0; i < c.length; i++)
    d += String.fromCharCode(c[i]);
  return typeof btoa < "u" ? btoa(d) : typeof Buffer < "u" ? Buffer.from(c).toString("base64") : "";
}
function ka(t, e = "ashlar-ashlar") {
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
    const c = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++)
      c[i] = a.charCodeAt(i);
    const d = Sa(c, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(d);
    if (typeof Buffer < "u")
      return Buffer.from(d).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Ca(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, c = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: c };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function Ii(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Ca(e);
  return n.codec === "base64" ? Aa(t) : n.codec === "xor" ? Ta(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => wa(a, n.shift));
}
function $e(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Ca(e);
  return n.codec === "base64" ? Ea(t) : n.codec === "xor" ? ka(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => wa(a, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const o = i[e];
    o && o.deobfuscate();
  }
  const a = {
    "data-ashlar-obfuscator": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Codec used to deobfuscate text or links" },
    "data-ashlar-obfuscator-codec": { type: "enum", values: ["rot13", "base64", "xor"], fallback: "rot13", effect: n, description: "Explicit codec override attribute" },
    "data-ashlar-obfuscator-key": { type: "string", effect: n, description: "Encryption or masking key for XOR codec" }
  };
  function c(i) {
    return i[e] ? i[e] : (i[e] = this, this.dom = i, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  c.prototype.deobfuscate = function() {
    const i = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((m) => !this.dom.contains(m.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const m = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(p) {
          return p.parentElement && p.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; m.nextNode(); )
        this._originalTextNodes.push({
          node: m.currentNode,
          raw: m.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), r = parseInt(s, 10), l = isNaN(r) ? 13 : r, f = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), g = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let u = "rot";
    f === "xor" || f === "base64" ? u = f : g && (u = "xor");
    const h = g || "ashlar-ashlar", v = { codec: u, shift: l, key: h };
    if (this._originalTextNodes)
      for (let m = 0; m < this._originalTextNodes.length; m++) {
        const p = this._originalTextNodes[m];
        p.node && p.raw && p.raw.length > 0 && (p.node.nodeValue = $e(p.raw, v));
      }
    if (i && this._originalHref) {
      const m = $e(this._originalHref, v);
      this.dom.setAttribute("href", m);
    }
    q(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: u,
      shift: l,
      key: u === "xor" ? h : null
    });
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const o = this._originalTextNodes[i];
          o.node && o.raw && (o.node.nodeValue = o.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const d = z(t, e, c, "ashlar-obfuscator", {
    attributes: a
  });
  d.obfuscate = Ii, d.deobfuscate = $e, d.utf8ToBase64 = Aa, d.base64ToUtf8 = Ea, d.xorObfuscate = Ta, d.xorDeobfuscate = ka;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function a(o) {
    return o.isContentEditable ? !1 : (o.protocol === "http:" || o.protocol === "https:") && o.hostname !== window.location.hostname;
  }
  function c(o) {
    return ((o.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function d(o) {
    return this.dom = o, this._added = null, this.sync(), this;
  }
  d.prototype.sync = function() {
    const o = a(this.dom);
    o && !this._added ? this._decorate() : !o && this._added && this._restore();
  }, d.prototype._decorate = function() {
    const o = this.dom;
    if (o.getAttribute("data-ashlar-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((l) => !o.relList.contains(l)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = c(o), this._added = { target: o.getAttribute("target"), rel: s, hint: r }, o.target = "_blank", o.relList.add(...s), o.appendChild(r), o.setAttribute("data-ashlar-external-link", "processed"), q(o, "ashlar-external-links:processed", {
      link: o,
      href: o.href
    });
  }, d.prototype._restore = function() {
    const o = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? o.removeAttribute("target") : o.setAttribute("target", s.target), o.relList.remove(...s.rel), o.relList.length || o.removeAttribute("rel"), o.removeAttribute("data-ashlar-external-link"));
  }, d.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = z(t, e, d, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(o) {
      o[e].sync();
    }
  });
  i.process = function(o) {
    const s = o || document.body;
    i(s);
    for (const r of s.querySelectorAll(t)) r[e].sync();
  }, $t(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const o of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      o.textContent = c(o.parentElement);
  }), gt(function() {
    document.body.addEventListener("click", function(o) {
      const s = o.target.closest("a, area");
      s && s.getAttribute("data-ashlar-external-link") === "processed" && q(s, "ashlar-external-links:clicked", {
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
  function c(p) {
    n && (n.textContent = p, n.classList.add("ashlar-link-status--visible"));
  }
  function d() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(p, A) {
    if (A.target.closest("a, button, input, select, textarea")) return;
    const S = p.querySelector("a");
    if (!S) return;
    const C = S.getAttribute("href");
    if (!C || !Ft(C, "href")) return;
    if (A.ctrlKey || A.metaKey || A.button === 1) {
      window.open(C, "_blank", "noopener,noreferrer");
      return;
    }
    G(p, "ashlar-link:navigate", { target: p, href: C, link: S }).defaultPrevented || S.click();
  }
  function o(p) {
    const A = p.querySelector("a");
    if (!A) return;
    const S = A.getAttribute("href");
    S && c(S);
  }
  function s() {
    d();
  }
  function r(p) {
    p[e + "Row"] || !p.querySelector("a") || (p[e + "Row"] = !0, p._ashlarLinkClick = function(S) {
      i(p, S);
    }, p._ashlarLinkEnter = function() {
      o(p);
    }, p.addEventListener("click", p._ashlarLinkClick), p.addEventListener("mouseenter", p._ashlarLinkEnter), p.addEventListener("mouseleave", s));
  }
  function l(p) {
    p[e + "Row"] && (p._ashlarLinkClick && p.removeEventListener("click", p._ashlarLinkClick), p._ashlarLinkEnter && p.removeEventListener("mouseenter", p._ashlarLinkEnter), p.removeEventListener("mouseleave", s), delete p._ashlarLinkClick, delete p._ashlarLinkEnter, delete p[e + "Row"]);
  }
  function f(p) {
    if (!p[e + "Init"]) return;
    const A = p.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && p.querySelector("tbody") || p;
      for (const C of S.querySelectorAll("tr"))
        l(C);
    } else
      l(p);
    delete p[e + "Init"];
  }
  function g(p) {
    if (p[e + "Init"]) return;
    p[e + "Init"] = !0;
    const A = p.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && p.querySelector("tbody") || p;
      for (const C of S.querySelectorAll("tr"))
        r(C);
    } else
      r(p);
  }
  function u(p) {
    p.hasAttribute && p.hasAttribute(t) && g(p);
    const A = p.querySelectorAll ? p.querySelectorAll("[" + t + "]") : [];
    for (const S of A)
      g(S);
  }
  function h() {
    gt(function() {
      Ne({
        query: "[" + t + "]",
        onInit: function(p) {
          u(p);
        },
        onSubtreeChange: function(p, A) {
          for (let S = 0; S < A.addedNodes.length; S++) {
            const C = A.addedNodes[S];
            if (C.nodeType === 1) {
              if (C.tagName === "TR")
                r(C);
              else if (C.querySelectorAll) {
                const R = C.querySelectorAll("tr");
                for (let y = 0; y < R.length; y++)
                  r(R[y]);
              }
            }
          }
        }
      }), Qt([t], function(p) {
        p.hasAttribute && p.hasAttribute(t) ? u(p) : f(p);
      });
    }, "ashlar-link");
  }
  function v(p) {
    u(p);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: v, destroy: f });
  function m() {
    a(), h(), v(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", m) : m();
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
  function a(c) {
    if (c[e]) return c[e];
    if (!(!c || c.tagName !== "A" && c.tagName !== "BUTTON"))
      return c[e] = this, this.dom = c, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(c) {
    if (this.dom.tagName === "A" && (c.ctrlKey || c.metaKey || c.shiftKey || c.altKey || c.button !== 0))
      return;
    let d = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (d || (d = (this.dom.getAttribute("href") || "").trim()), !d || d === "#")
      return;
    !d.startsWith("#") && !d.startsWith(".") && !d.startsWith("[") && (d = "#" + d);
    let i = null;
    try {
      i = document.querySelector(d);
    } catch {
      const h = d.replace(/^#/, "");
      i = document.getElementById(h);
    }
    if (!i) return;
    c.preventDefault();
    const o = this.dom.getAttribute("data-ashlar-scroll-set");
    if (o) {
      const u = o.indexOf(":");
      if (u !== -1) {
        const h = o.slice(0, u).trim(), v = o.slice(u + 1).trim();
        try {
          const m = document.querySelector(h);
          m && (m.value = v, m.dispatchEvent(new Event("input", { bubbles: !0 })), m.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (G(this.dom, "ashlar-scroll:before-scroll", {
      target: i,
      link: this.dom,
      href: d
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", l = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (i.scrollIntoView({ behavior: r, block: l }), Ct(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", d);
      } catch {
      }
    const g = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (g !== "false" && g !== "0") {
      const u = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), h = isNaN(u) ? 450 : u;
      window.setTimeout(function() {
        let v = null;
        if (g && g !== "true" && g !== "1")
          try {
            v = document.querySelector(g);
          } catch {
          }
        v || (v = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !v && i.getAttribute("tabindex") !== null && (v = i), v && typeof v.focus == "function" && v.focus({ preventScroll: !0 });
      }, h);
    }
    q(this.dom, "ashlar-scroll:scrolled", {
      target: i,
      link: this.dom,
      href: d
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, z(t, e, a, "ashlar-scroll", {
    attributes: n
  });
})();
function Di(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function Oi(t) {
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
    "data-ashlar-scrollspy": { effect: o, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, c = "0px 0px -60% 0px";
  function d(s) {
    this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const r = s.querySelectorAll('a[href^="#"]');
    for (let f = 0; f < r.length; f++) {
      const g = Oi(r[f].getAttribute("href")), u = g ? document.getElementById(g) : null;
      u && (this._links.has(g) || (this._links.set(g, []), this._sections.push(u), this._geometry.set(g, { inZone: !1, fullyVisible: !1 })), this._links.get(g).push(r[f]));
    }
    if (this._sections.sort(function(f, g) {
      return f.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), i(this, this._committed, !0), !this._sections.length) return this;
    const l = this;
    this._zone = new IntersectionObserver(function(f) {
      for (let g = 0; g < f.length; g++)
        l._geometry.get(f[g].target.id).inZone = f[g].isIntersecting;
      l._update();
    }, { rootMargin: c, threshold: 0 }), this._end = new IntersectionObserver(function(f) {
      for (let g = 0; g < f.length; g++)
        l._geometry.get(f[g].target.id).fullyVisible = f[g].intersectionRatio >= 0.98;
      l._update();
    }, { threshold: [0.98, 1] });
    for (let f = 0; f < this._sections.length; f++) this._zone.observe(this._sections[f]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  d.prototype._update = function() {
    const s = this, r = Di(this._sections.map(function(l) {
      const f = s._geometry.get(l.id);
      return { id: l.id, inZone: f.inZone, fullyVisible: f.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(s, r, l) {
    const f = r ? s._links.get(r) : null;
    if (f)
      for (let g = 0; g < f.length; g++)
        l ? f[g].setAttribute("aria-current", n) : f[g].removeAttribute("aria-current");
  }
  function o(s) {
    const r = s[e];
    if (!r) return;
    const l = r._committed, f = s.getAttribute(t) || "";
    if (f === l) return;
    if (G(s, "ashlar-scrollspy:before-change", { from: l, to: f }).defaultPrevented) {
      s.setAttribute(t, l);
      return;
    }
    i(r, l, !1), i(r, f, !0), r._committed = f;
    const u = f ? r._links.get(f) : null;
    q(s, "ashlar-scrollspy:change", { from: l, to: f, link: u ? u[0] : null });
  }
  z(t, e, d, "ashlar-scrollspy", {
    attributes: a
  });
})();
function Mi(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function Ni(t, e, n, a) {
  const d = t != null && String(t).trim() !== "" ? String(t).trim() : Rn(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(d)) return null;
  const i = d.indexOf(".");
  return {
    value: parseFloat(d),
    decimals: i === -1 ? 0 : d.length - i - 1
  };
}
function Fi(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * Mi(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: h, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = Y(n), c = /* @__PURE__ */ new Set();
  let d = null;
  function i(v) {
    for (let m = 0; m < v.length; m++) {
      const p = v[m];
      if (!p.isIntersecting) continue;
      const A = p.target[e];
      s(A, p.target), A && A._run();
    }
  }
  function o(v) {
    d || (d = new IntersectionObserver(i, { threshold: 0.4 })), c.add(v), d.observe(v.dom);
  }
  function s(v, m) {
    v && c.delete(v), d && d.unobserve(m), d && c.size === 0 && (d.disconnect(), d = null);
  }
  function r(v) {
    return v.getAttribute(t) === "done" ? "done" : "idle";
  }
  const l = /* @__PURE__ */ new Set();
  let f = !1;
  function g() {
    $t(), !f && (f = !0, document.addEventListener("ashlar-core:locale-change", function() {
      l.forEach(function(v) {
        v._onLocaleChange();
      });
    }));
  }
  function u(v) {
    return this.dom = v, X(this, v, a), this.isRunning = !1, this._frame = 0, this._authored = v.textContent, this._parsed = this._target(), this._committed = r(v), l.add(this), g(), this._committed === "idle" && this._arm(), this;
  }
  u.prototype._target = function() {
    const v = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), m = se(Z(this.dom));
    return Ni(v, this._authored, m.groupSep, m.decimalSep);
  }, u.prototype._onLocaleChange = function() {
    const v = this._target() || this._parsed;
    if (!v) return;
    this._parsed = v;
    const m = nt(v.value, Z(this.dom), { maxDecimals: v.decimals });
    this._authored = m, this.isRunning || (this.dom.textContent = m);
  }, u.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const v = this._target();
      v && (this._parsed = v);
    }
    o(this);
  }, u.prototype._run = function() {
    const v = this.dom, m = this._target() || this._parsed;
    if (!m) {
      v.setAttribute(t, "done");
      return;
    }
    if (this._parsed = m, G(v, "ashlar-count:before-start", { value: m.value }).defaultPrevented || ie() || !(this.duration > 0)) {
      v.setAttribute(t, "done");
      return;
    }
    const A = this, S = this.duration, C = performance.now();
    this.isRunning = !0, q(v, "ashlar-count:start", { value: m.value });
    function R(y) {
      if (!document.body.contains(v)) {
        A.isRunning = !1, A._frame = 0;
        return;
      }
      const _ = (y - C) / S;
      if (_ >= 1) {
        A._frame = 0, v.setAttribute(t, "done");
        return;
      }
      v.textContent = nt(Fi(m.value, _, m.decimals), Z(v), { maxDecimals: m.decimals }), A._frame = requestAnimationFrame(R);
    }
    this._frame = requestAnimationFrame(R);
  }, u.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, u.prototype.destroy = function() {
    this.dom[e] && (l.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function h(v) {
    const m = v[e];
    if (!m) return;
    const p = r(v);
    if (p === m._committed) return;
    if (m._committed = p, p === "idle") {
      m._arm();
      return;
    }
    s(m, v), m._stop(), v.textContent = m._authored;
    const A = m._target();
    q(v, "ashlar-count:done", { value: A ? A.value : null });
  }
  z(t, e, u, "ashlar-count", {
    attributes: n
  });
})();
function Pi(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function Bi(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: h, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, c = "cubic-bezier(0.2, 0.7, 0.2, 1)", d = 90, i = 450, o = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let r = null;
  function l(v) {
    let m = 0;
    for (let p = 0; p < v.length; p++) {
      const A = v[p], S = A.target[e];
      if (S) {
        if (S._committed === "auto") {
          const C = A.boundingClientRect, R = Pi(C.top, C.bottom, window.innerHeight);
          R === "shown" && g(S), S._quiet = R === "shown", A.target.setAttribute(t, R);
          continue;
        }
        A.isIntersecting && (S._delay = Bi(m++, d, i), A.target.setAttribute(t, "shown"));
      }
    }
  }
  function f(v) {
    r || (r = new IntersectionObserver(l, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(v), r.observe(v.dom);
  }
  function g(v) {
    s.delete(v) && (r && r.unobserve(v.dom), r && s.size === 0 && (r.disconnect(), r = null));
  }
  function u(v) {
    this.dom = v, this._animation = null, this._delay = 0, this._quiet = !1;
    const m = v.getAttribute(t);
    return this._committed = m === "idle" || m === "shown" ? m : "auto", ie() && this._committed !== "shown" ? (this._committed = "shown", v.setAttribute(t, "shown"), this) : (this._committed !== "shown" && f(this), this);
  }
  u.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ie()) return;
    const v = this;
    this._animation = this.dom.animate(o, {
      duration: a,
      delay: this._delay,
      easing: c,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      v._animation = null;
    };
  }, u.prototype.destroy = function() {
    this.dom[e] && (g(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function h(v) {
    const m = v[e];
    if (!m) return;
    const p = v.getAttribute(t) === "idle" ? "idle" : "shown";
    if (p === m._committed) return;
    if (p === "idle") {
      m._animation && m._animation.cancel(), m._animation = null, m._committed = "idle", f(m);
      return;
    }
    if (m._quiet) {
      m._quiet = !1, m._committed = "shown";
      return;
    }
    if (G(v, "ashlar-reveal:before-show", { target: v }).defaultPrevented) {
      v.setAttribute(t, "idle");
      return;
    }
    g(m), m._committed = "shown", m._play(), m._delay = 0, q(v, "ashlar-reveal:show", { target: v });
  }
  z(t, e, u, "ashlar-reveal", {
    attributes: n
  });
})();
function Ui(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const d = t.chars - 1;
    return d <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: d, phase: "erase" }, wait: n.erase };
  }
  const c = t.chars + 1;
  return c >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: c, phase: "type" }, wait: n.type };
}
function Hi(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: o, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = Y(n), c = 350, d = 300;
  function i(s) {
    this.dom = s, X(this, s, a), this._items = [];
    for (let l = 0; l < s.children.length; l++)
      s.children[l].tagName === "LI" && this._items.push(s.children[l]);
    if (this._texts = this._items.map(function(l) {
      return l.textContent;
    }), this._lengths = this._texts.map(function(l) {
      return Array.from(l).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || ie(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(l) {
      l.type === "focusout" && s.contains(l.relatedTarget) || (r._held = !1);
    }, s.addEventListener("pointerenter", this._onHold), s.addEventListener("pointerleave", this._onRelease), s.addEventListener("focusin", this._onHold), s.addEventListener("focusout", this._onRelease), this._committed = s.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (s.getAttribute(t) !== "running" && s.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  i.prototype._timing = function() {
    const s = this.speed;
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: c };
  }, i.prototype._render = function() {
    const s = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const l = this._items[r];
      r === s.index ? (l.removeAttribute("hidden"), l.textContent = Hi(this._texts[r], s.chars)) : (l.setAttribute("hidden", ""), l.textContent = this._texts[r]);
    }
  }, i.prototype._schedule = function(s) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, s);
  }, i.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(d);
      return;
    }
    const s = Ui(this._state, this._lengths, this._timing());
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
  function o(s) {
    const r = s[e];
    if (!r || r._inert) return;
    const l = r._committed, f = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (f === l) return;
    const g = f === "paused";
    if ((g ? G(s, "ashlar-typewriter:before-pause", { index: r._state.index }) : G(s, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      s.setAttribute(t, l);
      return;
    }
    r._committed = f, r._complete(), g ? q(s, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(s, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  z(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function zi(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function c(i) {
    this.dom = i, this._originals = [];
    for (let s = 0; s < i.children.length; s++)
      i.children[s].tagName === "LI" && this._originals.push(i.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || ie(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const o = this;
    return this._resize = new ResizeObserver(function() {
      o._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  c.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, o = this.dom.scrollWidth / i, s = zi(o, this.dom.parentElement.clientWidth);
    for (let r = i; r < s; r++)
      for (let l = 0; l < this._originals.length; l++) {
        const f = this._originals[l].cloneNode(!0);
        f.setAttribute(n, ""), f.setAttribute("aria-hidden", "true"), f.setAttribute("inert", "");
        const g = f.querySelectorAll("[id]");
        for (let u = 0; u < g.length; u++) g[u].removeAttribute("id");
        f.removeAttribute("id"), this.dom.appendChild(f), this._clones.push(f);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, c.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let i = 0; i < this._clones.length; i++) this._clones[i].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function d(i) {
    const o = i[e];
    if (!o || o._inert) return;
    const s = o._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === s) return;
    const l = r === "paused";
    if ((l ? G(i, "ashlar-marquee:before-pause", { target: i }) : G(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, s);
      return;
    }
    o._committed = r, l ? q(i, "ashlar-marquee:pause", { target: i }) : q(i, "ashlar-marquee:resume", { target: i });
  }
  z(t, e, c, "ashlar-marquee", {
    attributes: a
  });
})();
const ne = ["Ctrl", "Alt", "Shift", "Meta"], Ki = {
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
function La(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = Ki[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function xa(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let c = "";
  for (let i = 0; i < n.length; i++) {
    const o = La(n[i]);
    if (!o) return "";
    if (ne.indexOf(o) !== -1) {
      a.add(o);
      continue;
    }
    if (c) return "";
    c = o;
  }
  if (!c) return "";
  const d = [];
  for (let i = 0; i < ne.length; i++)
    a.has(ne[i]) && d.push(ne[i]);
  return d.push(c), d.join("+");
}
function ji(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let c = 0; c < n.length; c++) {
    const d = xa(n[c]);
    d && a.indexOf(d) === -1 && a.push(d);
  }
  return a;
}
function Wi(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : xa(a ? a + "+" + n : n);
}
function Vi(t) {
  if (!t) return "";
  const e = La(t.key);
  if (!e || ne.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function Gi(t) {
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
function $i(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const c = String(e.tagName || "").toLowerCase();
  return c === "button" ? a === "Enter" || a === "Space" : c === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", c = "data-ashlar-key-modifier", d = "data-ashlar-key-for", i = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function o(A) {
    const S = A[e];
    if (S) {
      if (!A.hasAttribute(t)) {
        S.destroy();
        return;
      }
      S.sync();
    }
  }
  function s(A) {
    const S = A[i];
    S && !A.hasAttribute(d) && S.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: o, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: o, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: o, description: "Permits shortcut execution even when focused inside an editable input" }
  }, l = {
    "data-ashlar-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, f = /* @__PURE__ */ new Set();
  let g = null;
  function u() {
    g || (g = function(A) {
      if (A.defaultPrevented || A.isComposing || A.repeat) return;
      const S = Vi(A);
      if (!S) return;
      const C = Ua(A.target), R = document.querySelectorAll("[" + t + "], [" + d + "]");
      let y = null, _ = !1, E = !1;
      for (let T = 0; T < R.length; T++) {
        const L = R[T], k = L[e] || L[i];
        if (!k || !k.matches(S) || C && !k.allowsInput()) continue;
        const x = k.resolveTarget(), D = Gi(x);
        if (!(!D || !Ha(x, D))) {
          if ($i(A, x, D, S)) {
            E = !0;
            continue;
          }
          y ? _ = !0 : y = { host: L, target: x, action: D };
        }
      }
      if (E || !y) return;
      _ && j('[ashlar-key] Duplicate active shortcut "' + S + '"; first DOM match wins.');
      const w = {
        source: y.host,
        target: y.target,
        action: y.action,
        key: S,
        event: A
      };
      G(y.host, "ashlar-key:before-trigger", w).defaultPrevented || (A.preventDefault(), y.target[y.action](), q(y.host, "ashlar-key:trigger", w));
    }, document.addEventListener("keydown", g));
  }
  function h() {
    f.size > 0 || !g || (document.removeEventListener("keydown", g), g = null);
  }
  function v(A) {
    return this.dom = A, this.shortcuts = [], f.add(this), this.sync(), u(), this;
  }
  v.prototype.sync = function() {
    this.shortcuts = ji(this.dom.getAttribute(t));
  }, v.prototype.matches = function(A) {
    return this.shortcuts.indexOf(A) !== -1;
  }, v.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, v.prototype.resolveTarget = function() {
    const A = this.dom.getAttribute(n);
    return A ? p(A, n) : this.dom;
  }, v.prototype.destroy = function() {
    this.dom[e] && (f.delete(this), delete this.dom[e], h());
  };
  function m(A) {
    return this.dom = A, f.add(this), u(), this;
  }
  m.prototype._modifierContext = function() {
    return this.dom.closest("[" + c + "], [data-ashlar-key-map]");
  }, m.prototype.shortcut = function() {
    const A = this._modifierContext(), S = A && (A.getAttribute(c) || A.getAttribute("data-ashlar-key-map")) || "";
    return Wi(S, this.dom.textContent);
  }, m.prototype.matches = function(A) {
    return this.shortcut() === A;
  }, m.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const A = this._modifierContext();
    return !!(A && A.hasAttribute(a));
  }, m.prototype.resolveTarget = function() {
    return p(this.dom.getAttribute(d), d);
  }, m.prototype.destroy = function() {
    this.dom[i] && (f.delete(this), delete this.dom[i], h());
  };
  function p(A, S) {
    if (!A) return null;
    try {
      const C = document.querySelector(A) || document.getElementById(A);
      return C || j("[ashlar-key] Target not found for " + S + ' selector or ID "' + A + '".'), C;
    } catch {
      const R = document.getElementById(A);
      return R || (j("[ashlar-key] Invalid " + S + ' selector "' + A + '".'), null);
    }
  }
  z(t, e, v, "ashlar-key", {
    attributes: r
  }), z(d, i, m, "ashlar-key-for", {
    attributes: l
  });
})();
function Qi(t, e, n = 100) {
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
    const o = i[e];
    o && d.call(o);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function c(i) {
    return this.dom = i, this._parentObserver = null, d.call(this), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function d() {
    const i = this.dom.getAttribute("data-ashlar-progress"), o = this.dom.parentElement, s = o ? o.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), l = Qi(r, s, 100), f = Yr(i, l);
    this.dom.style.width = f.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(f.min)), this.dom.setAttribute("aria-valuemax", String(f.max)), this.dom.setAttribute("aria-valuenow", String(f.clampedValue)), q(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: f.value,
      max: f.max,
      percentage: f.percentage
    });
  }
  z(
    t,
    e,
    c,
    "ashlar-progress",
    {
      attributes: a
    }
  ), Qt(["data-ashlar-progress-max"], function(i) {
    const o = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let s = 0; s < o.length; s++) {
      const r = o[s][e];
      r && d.call(r);
    }
  });
})();
function Xi(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function Yi(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let c = 0; c < a.length; c++) {
    const d = e[a[c]];
    let i = "";
    if (d.col !== null && d.col !== void 0 ? i = t[d.col] || "" : d.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(d.attr) || ""), !qn(i, d.values))
      return !1;
  }
  return !0;
}
function ir(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const c = e.getAttribute("data-ashlar-filter-col");
    if (c !== null && !isNaN(parseInt(c, 10)))
      return parseInt(c, 10);
    if (typeof e.closest == "function") {
      const d = e.closest("th");
      if (d && typeof d.cellIndex == "number")
        return d.cellIndex;
      const i = e.closest("[data-ashlar-popover], [id]");
      if (i && i.id) {
        const o = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (o && typeof o.querySelector == "function") {
          const s = o.querySelector('[data-ashlar-popover-for="' + i.id + '"]');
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
    const c = t.querySelectorAll("thead th, tr:first-child th"), d = String(n).trim().toLowerCase();
    for (let i = 0; i < c.length; i++) {
      const o = c[i], s = o.getAttribute("data-ashlar-table-filter-col") || o.getAttribute("data-ashlar-filter-col") || o.getAttribute("data-ashlar-filter-key") || o.getAttribute("data-ashlar-table-col") || o.getAttribute("data-ashlar-col") || o.getAttribute("data-ashlar-field");
      if (s && s.trim().toLowerCase() === d)
        return typeof o.cellIndex == "number" ? o.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, o = i && i.id || e.id || null;
      if (o)
        for (let s = 0; s < c.length; s++) {
          const r = c[s];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + o + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : s;
        }
    }
    for (let i = 0; i < c.length; i++) {
      const o = c[i], r = Array.from(o.childNodes || []).filter((f) => f.nodeType === 3), l = (r.length > 0 ? r.map((f) => f.textContent.trim()).join(" ") : o.textContent || "").trim().toLowerCase();
      if (l && l === d)
        return typeof o.cellIndex == "number" ? o.cellIndex : i;
    }
  }
  return null;
}
function Ji(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const c = t[a];
    !e && c.key && (e = c.key), c.checked && !c.isReset && c.value && n.push(c.value);
  }
  return { key: e, values: n };
}
function Zi(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function sr(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", c = "data-ashlar-filter-hide", d = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", o = "data-ashlar-hash", s = "data-ashlar-query", r = "data-ashlar-filter-values", l = "data-ashlar-filter-target", f = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const g = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: Q, fallback: null, effect: R, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: R, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: R, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: R, description: "Encoded active filter values" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" }
  }, u = Y(g);
  function h(y) {
    if (!y.hasAttribute(s)) return null;
    const _ = y.getAttribute(s);
    if (_ && _.trim() !== "") return _.trim();
    const E = y.getAttribute(i);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const w = y.querySelector("[" + n + "]");
    if (w) {
      const b = w.getAttribute(n);
      if (b && b.trim() !== "") return b.trim();
    }
    return It(y, "filter");
  }
  function v(y) {
    return y.hasAttribute(d) || !y.getAttribute(a);
  }
  function m(y) {
    const _ = y.dom.querySelectorAll("[" + n + "]"), E = [];
    for (let b = 0; b < _.length; b++) {
      const T = _[b];
      E.push({
        key: T.getAttribute(n),
        value: T.getAttribute(a) || "",
        checked: T.checked,
        isReset: v(T)
      });
    }
    const w = Ji(E);
    return { key: w.key, values: w.values, targetId: y.targetId };
  }
  function p(y, _, E) {
    const w = y.querySelectorAll("[" + n + "]"), b = Array.isArray(E) && E.length > 0;
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      v(L) ? L.checked = !b : b && L.getAttribute(n) === _ && E.indexOf(L.getAttribute(a)) !== -1 ? L.checked = !0 : L.checked = !1;
    }
  }
  function A(y) {
    this.dom = y, X(this, y, u);
    const _ = y.getAttribute(i);
    this.colIndex = _ !== null ? parseInt(_, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = At(y, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = h(y), this.queryEnabled = !!this.queryParam;
    const E = this, w = Mt(function() {
      E._destroyed || E._render();
    });
    this._queueRender = w;
    const b = Mt(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = b;
    function T() {
      if (!E.targetId) return;
      const k = document.getElementById(E.targetId);
      k && !k.hasAttribute(l) && k.setAttribute(l, E.targetId);
    }
    this._ensureTargetMarked = T, T(), dt(function() {
      E._destroyed || T();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const k = lt(E.nsKey), x = sn(k);
      x && x.key && x.values.length > 0 ? p(E.dom, x.key, x.values) : p(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const k = Nt(E.queryParam), x = cn(k), D = E.dom.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
      p(E.dom, O, x), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let L = !1;
    if (this.hashEnabled) {
      const k = lt(this.nsKey), x = sn(k);
      x && x.key && x.values.length > 0 && (p(y, x.key, x.values), dt(function() {
        E._destroyed || E._render();
      }), L = !0);
    } else if (this.queryEnabled) {
      const k = Nt(this.queryParam), x = cn(k);
      if (x.length > 0) {
        const D = y.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
        p(y, O, x), dt(function() {
          E._destroyed || E._render();
        }), L = !0;
      }
    }
    if (!L) {
      const k = sr(y.getAttribute(r));
      if (k.length > 0) {
        const x = y.querySelector("[" + n + "]"), D = x ? x.getAttribute(n) : null;
        D && (p(y, D, k), dt(function() {
          E._destroyed || E._render();
        }), L = !0);
      }
    }
    if (!L) {
      const k = y.querySelectorAll("[" + n + "]");
      for (let x = 0; x < k.length; x++)
        if (k[x].checked && !v(k[x])) {
          dt(function() {
            E._destroyed || E._render();
          });
          break;
        }
    }
    return this;
  }
  A.prototype._attachHandlers = function() {
    const y = this;
    this._onDomChange = function(_) {
      const E = _.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(n)) return;
      const w = Array.from(y.dom.querySelectorAll("[" + n + "]"));
      if (v(E)) {
        for (let b = 0; b < w.length; b++)
          v(w[b]) || (w[b].checked = !1);
        E.checked = !0, y._queueRender();
        return;
      }
      if (E.checked) {
        for (let T = 0; T < w.length; T++)
          v(w[T]) && (w[T].checked = !1);
        let b = !1;
        for (let T = 0; T < w.length; T++)
          if (v(w[T])) {
            b = !0;
            break;
          }
        if (b) {
          let T = !0;
          for (let L = 0; L < w.length; L++)
            if (!v(w[L]) && !w[L].checked) {
              T = !1;
              break;
            }
          if (T)
            for (let L = 0; L < w.length; L++)
              v(w[L]) ? w[L].checked = !0 : w[L].checked = !1;
        }
      } else {
        let b = !1;
        for (let T = 0; T < w.length; T++)
          if (!v(w[T]) && w[T].checked) {
            b = !0;
            break;
          }
        if (!b)
          for (let T = 0; T < w.length; T++)
            v(w[T]) && (w[T].checked = !0);
      }
      y._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, A.prototype._render = function() {
    const y = this, _ = m(this), E = this._lastSnapshot;
    if (!(!E || E.key !== _.key || Xi(E.values, _.values))) return;
    _.key === null || _.values.length;
    const b = document.getElementById(y.targetId), T = {
      key: _.key,
      values: _.values.slice(),
      targetId: y.targetId
    };
    q(y.dom, "ashlar-filter:change", T);
    let L = !1;
    b && b !== y.dom && G(b, "ashlar-filter:change", T).defaultPrevented && (L = !0);
    const k = E && E.values.length > 0, x = _.values.length === 0;
    if (k && x) {
      const O = { targetId: y.targetId };
      q(y.dom, "ashlar-filter:reset", O), b && b !== y.dom && q(b, "ashlar-filter:reset", O);
    }
    this._lastSnapshot = { key: _.key, values: _.values.slice() };
    const D = Zi(_.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const O = Gr(_.key, _.values);
      pt(this.nsKey, O);
    } else if (this.queryEnabled) {
      const O = Qr(_.values), F = this.queryParam || _.key;
      F && Be(F, O);
    }
    this._delegated = L, !L && y._applyDomFilter(b);
  }, A.prototype._applyDomFilter = function(y) {
    const _ = y || document.getElementById(this.targetId);
    if (!_) return;
    const E = m(this), w = E.key === null || E.values.length === 0, b = _.tagName === "TABLE" ? _ : _.querySelector ? _.querySelector("table") : null;
    if (b)
      this._filterTableRows(E, b);
    else {
      const T = _.children;
      for (let L = 0; L < T.length; L++) {
        const k = T[L], x = w ? null : k.getAttribute("data-" + E.key), D = !w && x !== null && !qn(x, E.values), O = k.hasAttribute(c);
        D && !O ? k.setAttribute(c, "true") : !D && O && k.removeAttribute(c);
      }
    }
  };
  function S(y) {
    if (!y) return "";
    const _ = y.querySelector ? y.querySelector("[data-ashlar-value]") : null;
    return wt(_ || y);
  }
  function C(y) {
    return !!(!y || typeof y != "object" || y.tagName === "TEMPLATE" || typeof y.hasAttribute == "function" && (y.hasAttribute("data-ashlar-sort-exclude") || y.hasAttribute("data-ashlar-table-empty") || y.hasAttribute("hidden")) || y.classList && y.classList.contains("hidden") || y.style && y.style.display === "none");
  }
  A.prototype._filterTableRows = function(y, _) {
    if (!_) {
      const k = document.getElementById(this.targetId);
      if (!k || (_ = k.tagName === "TABLE" ? k : k.querySelector ? k.querySelector("table") : null, !_)) return;
    }
    const E = ir(_, this.dom, y.key, this.colIndex), w = y.key || this.dom.getAttribute("data-ashlar-filter-key") || (E !== null ? "col" + E : "attr-filter"), b = y.values;
    f.has(_) || f.set(_, {});
    const T = f.get(_);
    w && b.length > 0 ? T[w] = {
      col: E,
      values: b.slice(),
      attr: "data-" + w
    } : w && delete T[w];
    const L = _.tBodies;
    for (let k = 0; k < L.length; k++) {
      const x = L[k].rows;
      for (let D = 0; D < x.length; D++) {
        const O = x[D];
        if (C(O)) continue;
        const F = {};
        for (let U = 0; U < O.cells.length; U++)
          F[U] = S(O.cells[U]);
        const P = !Yi(F, T, O), H = O.hasAttribute(c);
        P && !H ? O.setAttribute(c, "true") : !P && H && O.removeAttribute(c);
      }
    }
  }, A.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const y = document.getElementById(this.targetId);
    if (y) {
      const _ = y.tagName === "TABLE" ? y : y.querySelector ? y.querySelector("table") : null;
      if (_ && f.has(_)) {
        const E = f.get(_), w = ir(_, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), b = this.dom.getAttribute("data-ashlar-filter-key") || (w !== null ? "col" + w : this.colIndex !== null ? "col" + this.colIndex : null);
        b && E[b] && (delete E[b], this._filterTableRows({ key: null, values: [] }, _)), Object.keys(E).length === 0 && f.delete(_);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && y.removeAttribute(l);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function R(y, _) {
    const E = y[e];
    if (!(!E || E._destroyed))
      if (_ === o)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = At(y, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (_ === s)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = h(y), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (_ === r) {
        const w = sr(y.getAttribute(r)), b = y.querySelector("[" + n + "]"), T = b ? b.getAttribute(n) : null;
        T && (p(y, T, w), E._render());
      } else _ === t && (E.targetId = y.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  z(t, e, A, "ashlar-filter", {
    attributes: g,
    subtreeQuery: "[" + t + "], [" + l + "]",
    onSubtreeChange: function(y, _) {
      if (_.addedNodes.length === 0 && _.removedNodes.length === 0) return;
      let E = null, w = null;
      if (y.hasAttribute(l) ? (w = y, E = y.getAttribute(l) || y.id) : y.hasAttribute(t) && (E = y.getAttribute(t), w = E ? document.getElementById(E) : null), !E || !w) return;
      const b = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let T = 0; T < b.length; T++) {
        const L = b[T][e];
        L && !L._destroyed && !L._delegated && m(L).values.length > 0 && L._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(y) {
        return !!At(y, "filter") || !!h(y);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", c = "data-ashlar-search-items", d = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", o = "data-ashlar-search-hide", s = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-search": { type: "string", effect: R, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: R, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: R, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, f = Y(l);
  function g(y) {
    const _ = At(y, "search");
    if (_) return _;
    if (y.id) {
      const E = document.querySelector("[" + n + '="' + y.id + '"]');
      if (E) {
        const w = At(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function u(y) {
    const _ = It(y, "search");
    if (_) return _;
    if (y.id) {
      const E = document.querySelector("[" + n + '="' + y.id + '"]');
      if (E) {
        const w = It(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function h(y) {
    return y.matches("input, textarea") ? y : y.querySelector("input, textarea");
  }
  function v(y, _) {
    const E = y.childNodes;
    for (let w = 0; w < E.length; w++) {
      const b = E[w];
      if (b.nodeType === 3) {
        _.push(b.nodeValue);
        continue;
      }
      b.nodeType === 1 && (b.hasAttribute(i) || v(b, _));
    }
  }
  function m(y) {
    if (y._ashlarSearchText !== void 0) return y._ashlarSearchText;
    const _ = [];
    v(y, _);
    const E = fi(_);
    return y._ashlarSearchText = E, E;
  }
  function p(y, _) {
    if (!y.id) return;
    const E = document.querySelectorAll("[" + n + '="' + y.id + '"]');
    for (const w of E) {
      const b = h(w);
      b && b.value !== _ && (b.value = _);
    }
  }
  function A(y) {
    this.dom = y, this.term = y.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const _ = this;
    return this.nsKey = g(y), this.hashEnabled = !!this.nsKey, this.queryParam = u(y), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Mt(function() {
      !_._destroyed && !_._delegated && _._applyDomFilter();
    }), this._onHashChange = function() {
      if (_._destroyed || !_.hashEnabled) return;
      const E = lt(_.nsKey), w = _.dom.getAttribute(t) || "";
      E !== null && E !== w ? _.dom.setAttribute(t, E) : E === null && w !== "" && _.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (_._destroyed || !_.queryEnabled) return;
      const E = Nt(_.queryParam) || "", w = _.dom.getAttribute(t) || "";
      E !== w && _.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), dt(function() {
      if (!_._destroyed) {
        if (_.hashEnabled) {
          const E = lt(_.nsKey);
          if (E !== null && E !== _.term) {
            _.term = E, _.dom.setAttribute(t, E), p(_.dom, E), _._apply();
            return;
          }
        } else if (_.queryEnabled) {
          const E = Nt(_.queryParam);
          if (E !== null && E !== _.term) {
            _.term = E, _.dom.setAttribute(t, E), p(_.dom, E), _._apply();
            return;
          }
        }
        te(_.term) && (p(_.dom, _.term), _._apply());
      }
    }), this;
  }
  A.prototype._apply = function() {
    const y = this.dom, _ = te(this.term), E = un(_);
    this.hashEnabled ? pt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && Be(this.queryParam, this.term ? this.term : null);
    const w = hi(y.getAttribute(d)), b = G(y, "ashlar-search:change", {
      term: _,
      tokens: E,
      targetId: y.id,
      fields: w
    });
    this._delegated = b.defaultPrevented, !b.defaultPrevented && this._applyDomFilter(E);
  }, A.prototype._applyDomFilter = function(y) {
    const _ = this.dom, E = y !== void 0 ? y : un(te(this.term)), w = _.getAttribute(c), b = w ? _.querySelectorAll(w) : _.children;
    for (let T = 0; T < b.length; T++) {
      const L = b[T];
      if (L.hasAttribute(i)) {
        L.hasAttribute(o) && L.removeAttribute(o);
        continue;
      }
      const k = E.length > 0 && !Jr(m(L), E), x = L.hasAttribute(o);
      k && !x ? L.setAttribute(o, "true") : !k && x && L.removeAttribute(o);
    }
  }, A.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(y) {
    if (this.dom = y, X(this, y, f), this.input = h(y), this._attachHandler(), this.input && this.input.value.trim()) {
      const _ = this;
      dt(function() {
        const E = document.getElementById(_.targetId);
        E && ((E.getAttribute(t) || "").trim() || _._write(_.input.value));
      });
    }
    return this;
  }
  S.prototype._write = function(y) {
    const _ = document.getElementById(this.targetId);
    _ && _.getAttribute(t) !== y && _.setAttribute(t, y);
  }, S.prototype._attachHandler = function() {
    if (!this.input) return;
    const y = this;
    this._onInput = function() {
      y._write(y.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, S.prototype.destroy = function() {
    this.dom[a] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[a]);
  };
  function C(y) {
    const _ = y.getAttribute("data-ashlar-search-clear-for");
    if (_) {
      const L = document.getElementById(_), k = document.querySelector("[" + n + '="' + _ + '"]'), x = k ? h(k) : null;
      return { target: L, input: x };
    }
    const E = y.closest("[" + t + "]");
    if (E) {
      const L = E.id ? document.querySelector("[" + n + '="' + E.id + '"]') : null, k = L ? h(L) : null;
      return { target: E, input: k };
    }
    const w = y.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (w) {
      const L = w.getAttribute("data-ashlar-table-source") || w.getAttribute("data-ashlar-list-source"), k = L ? document.getElementById(L) : null;
      if (k && k.hasAttribute(t)) {
        const x = document.querySelector("[" + n + '="' + L + '"]'), D = x ? h(x) : null;
        return { target: k, input: D };
      }
    }
    const b = y.closest("[" + n + "]");
    if (b) {
      const L = b.getAttribute(n), k = L ? document.getElementById(L) : null, x = h(b);
      return { target: k, input: x };
    }
    const T = y.parentElement;
    if (T) {
      const L = T.querySelector("[" + n + "]");
      if (L) {
        const k = L.getAttribute(n), x = k ? document.getElementById(k) : null, D = h(L);
        return { target: x, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(y) {
    const _ = y.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!_) return;
    const E = C(_);
    !E.target && !E.input || (y.preventDefault(), E.input && (E.input.value = "", E.input.focus()), E.target && E.target.setAttribute(t, ""));
  });
  function R(y, _) {
    const E = y[e];
    if (!E || E._destroyed) return;
    if (_ === s) {
      E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = g(y), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      return;
    }
    if (_ === r) {
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = u(y), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const w = y.getAttribute(t) || "";
    w !== E.term && (E.term = w, p(y, w), E._apply());
  }
  z(t, e, A, "ashlar-search", {
    attributes: l,
    onSubtreeChange: function(y, _) {
      const E = _.target;
      E && E._ashlarSearchText !== void 0 && delete E._ashlarSearchText, E && E.parentElement && E.parentElement._ashlarSearchText !== void 0 && delete E.parentElement._ashlarSearchText;
      const w = y[e];
      if (w && !w._destroyed && !w._delegated && te(w.term) && (_.addedNodes.length > 0 || _.removedNodes.length > 0)) {
        for (let b = 0; b < _.addedNodes.length; b++) {
          const T = _.addedNodes[b];
          T._ashlarSearchText !== void 0 && delete T._ashlarSearchText;
        }
        w._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(y) {
        return !!g(y) || !!u(y);
      }
    }
  }), z(n, a, S, "ashlar-search-control");
})();
function kt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function ts(t) {
  const e = kt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function es(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function ns(t, e, n, a) {
  const c = kt(t);
  if (c === "none") return () => 0;
  const d = c === "desc" ? -1 : 1, i = typeof a == "function" ? a : (o) => o;
  return function(o, s) {
    const r = i(o), l = i(s);
    return Pe(r, l, e, n) * d;
  };
}
function Qe(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function rs(t, e) {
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
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", c = "data-ashlar-sort-dir", d = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function o(h, v) {
    return h.getAttribute(v) || null;
  }
  const s = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: o, effect: u, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: o, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: u, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: u, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: u, description: "URL query parameter name for sort state persistence" }
  }, r = Y(s), l = /* @__PURE__ */ new WeakMap();
  function f(h, v, m) {
    if (v) {
      const p = h.querySelector('[data-ashlar-field="' + v + '"]');
      return p ? wt(p) : "";
    }
    return m != null && h.cells && h.cells[m] ? wt(h.cells[m]) : wt(h);
  }
  function g(h) {
    this.dom = h, X(this, h, r);
    const v = h.closest("th");
    this.column = !this.field && v ? v.cellIndex : null, this._state = kt(h.getAttribute(a)), h.hasAttribute(a) || h.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = At(h, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = It(h, "sort"), this.queryEnabled = !!this.queryParam;
    const m = this;
    this._onClick = function(A) {
      const S = A.target.closest("[" + c + "]");
      if (!S) return;
      const C = kt(S.getAttribute(c));
      m._apply(C);
    }, h.addEventListener("click", this._onClick), this._onSortChange = function(A) {
      if (m._destroyed || !A.detail) return;
      const S = m._resolveTarget();
      if (!(S && (A.target === S || S.contains(A.target)) || A.detail.targetId && A.detail.targetId === m.targetId)) return;
      if (es(
        { field: m.field, column: m.column },
        { field: A.detail.field, column: A.detail.column }
      )) {
        const y = kt(A.detail.direction);
        y && h.getAttribute(a) !== y && (m._state = y, h.setAttribute(a, y), m._updateAriaSort(y));
        return;
      }
      h.getAttribute(a) !== "none" && (m._state = "none", h.setAttribute(a, "none"), m._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (m._destroyed || !m.hashEnabled) return;
      const A = lt(m.nsKey), S = an(A);
      if (S)
        m.field !== null && S.fieldOrColumn === m.field || m.column !== null && String(m.column) === S.fieldOrColumn ? m._state !== S.direction && m._apply(S.direction, !0) : m._state !== "none" && (m._state = "none", h.setAttribute(a, "none"), m._updateAriaSort("none"));
      else if (m._state !== "none") {
        m._state = "none", h.setAttribute(a, "none"), m._updateAriaSort("none");
        const C = m._resolveTarget();
        C && (G(C, "ashlar-sort:change", {
          field: m.field,
          column: m.column,
          direction: "none",
          targetId: m.targetId
        }).defaultPrevented || m._defaultSort(C, "none"));
      }
    }, this._onPopState = function() {
      if (m._destroyed || !m.queryEnabled) return;
      const A = Nt(m.queryParam), S = on(), C = ln(A, S);
      if (C)
        m.field !== null && C.fieldOrColumn === m.field || m.column !== null && String(m.column) === C.fieldOrColumn ? m._state !== C.direction && m._apply(C.direction, !0) : m._state !== "none" && (m._state = "none", h.setAttribute(a, "none"), m._updateAriaSort("none"));
      else if (m._state !== "none") {
        m._state = "none", h.setAttribute(a, "none"), m._updateAriaSort("none");
        const R = m._resolveTarget();
        R && (G(R, "ashlar-sort:change", {
          field: m.field,
          column: m.column,
          direction: "none",
          targetId: m.targetId
        }).defaultPrevented || m._defaultSort(R, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let p = !1;
    if (this.hashEnabled) {
      const A = lt(this.nsKey), S = an(A);
      S && ((m.field !== null && S.fieldOrColumn === m.field || m.column !== null && String(m.column) === S.fieldOrColumn) && dt(function() {
        m._destroyed || m._apply(S.direction, !0);
      }), p = !0);
    } else if (this.queryEnabled) {
      const A = Nt(this.queryParam), S = on(), C = ln(A, S);
      C && ((m.field !== null && C.fieldOrColumn === m.field || m.column !== null && String(m.column) === C.fieldOrColumn) && dt(function() {
        m._destroyed || m._apply(C.direction, !0);
      }), p = !0);
    }
    if (!p) {
      const A = kt(h.getAttribute(a));
      A && A !== "none" && dt(function() {
        m._destroyed || m._apply(A, !0);
      });
    }
    return this;
  }
  g.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, g.prototype._updateAriaSort = function(h) {
    const v = this.dom.closest("th");
    v && v.setAttribute("aria-sort", ts(h));
  }, g.prototype._apply = function(h, v) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const C = this.dom.closest("th");
      C && C.cellIndex !== void 0 && (this.column = C.cellIndex);
    }
    const m = kt(h);
    this._state = m, this.dom.getAttribute(a) !== m && this.dom.setAttribute(a, m), this._updateAriaSort(m);
    const p = this._resolveTarget();
    if (!p) return;
    const A = {
      field: this.field,
      column: this.column,
      direction: m,
      targetId: this.targetId
    };
    if (!v) {
      if (this.hashEnabled) {
        const C = Vr(this.field !== null ? this.field : this.column, m);
        pt(this.nsKey, C);
      } else if (this.queryEnabled) {
        const C = $r(this.field !== null ? this.field : this.column, m);
        Be(this.queryParam, C);
      }
    }
    G(p, "ashlar-sort:change", A).defaultPrevented || this._defaultSort(p, m);
  }, g.prototype._defaultSort = function(h, v) {
    const m = rs(h, this.itemsSelector);
    if (!m.length) return;
    const p = m[0].parentNode, A = m.filter(function(C) {
      return !Qe(C);
    });
    if (!A.length) return;
    l.has(h) || l.set(h, A.slice());
    let S;
    if (v === "none") {
      const C = l.get(h) || A;
      l.delete(h), S = C.filter(function(R) {
        return R.parentNode === p && !Qe(R);
      });
    } else {
      const C = this.field, R = this.column, y = A.map(function(b) {
        return { el: b, val: f(b, C, R) };
      }), _ = Fe(y.map(function(b) {
        return b.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base", numeric: !0 }) : null, w = ns(v, _, E, function(b) {
        return b.val;
      });
      y.sort(w), S = y.map(function(b) {
        return b.el;
      });
    }
    Ur(function() {
      const C = document.createDocumentFragment();
      let R = 0;
      for (let y = 0; y < m.length; y++) {
        const _ = m[y];
        Qe(_) ? C.appendChild(_) : R < S.length && C.appendChild(S[R++]);
      }
      p.appendChild(C);
    });
  }, g.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function u(h, v) {
    const m = h[e];
    if (!(!m || m._destroyed))
      if (v === n) {
        const p = h.closest("th");
        m.column = !m.field && p ? p.cellIndex : null;
      } else if (v === a) {
        const p = kt(h.getAttribute(a));
        p !== m._state && m._apply(p);
      } else v === d ? (m.hashEnabled && m._onHashChange && window.removeEventListener("hashchange", m._onHashChange), m.nsKey = At(h, "sort"), m.hashEnabled = !!m.nsKey, m.hashEnabled && window.addEventListener("hashchange", m._onHashChange)) : v === i && (m.queryEnabled && m._onPopState && window.removeEventListener("popstate", m._onPopState), m.queryParam = It(h, "sort"), m.queryEnabled = !!m.queryParam, m.queryEnabled && window.addEventListener("popstate", m._onPopState));
  }
  z(t, e, g, "ashlar-sort", {
    attributes: s,
    persist: {
      attr: a,
      hashActive: function(h) {
        return !!At(h, "sort") || !!It(h, "sort");
      }
    }
  });
})();
function as(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let c = 0;
  if (Array.isArray(t))
    for (let o = 0; o < t.length; o++)
      a.has(t[o]) && c++;
  else
    c = a.size;
  const d = n > 0 && c === n, i = c > 0 && c < n;
  return { totalCount: n, selectedCount: c, isAllSelected: d, isIndeterminate: i };
}
function or(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function Xe(t, e, n) {
  const a = new Set(t);
  if (!Array.isArray(e)) return a;
  if (n)
    for (let c = 0; c < e.length; c++)
      e[c] != null && a.add(e[c]);
  else
    for (let c = 0; c < e.length; c++)
      a.delete(e[c]);
  return a;
}
const lr = {};
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(w) {
    var b;
    (b = w[e]) == null || b._syncSource();
  }
  function o(w) {
    const b = w[e];
    b && (b._selectable ? b._enableSelection() : b._disableSelection());
  }
  function s(w) {
    const b = w[e];
    if (!b || !b.isDataDriven || w.getAttribute("data-ashlar-table-source") !== b._boundSource) return;
    const T = w.hasAttribute("data-ashlar-table-window");
    T && !b._windowed ? (clearTimeout(b._initialRequestTimer), b._queryGen++, b._data = [], b._filteredData = [], b._hasInitialSeed = !1, b._enterWindowedMode(), b._kickWindowInitial()) : !T && b._windowed ? (clearTimeout(b._initialRequestTimer), b._exitWindowedMode()) : T && b._cache.configure({ windowSize: b._windowSize });
  }
  function r(w) {
    const b = w[e];
    !b || !b._windowed || b._cache.configure({ pageSize: b._windowPage });
  }
  function l(w) {
    const b = w[e];
    !b || !b._windowed || b._cache.configure({ threshold: b._windowThreshold });
  }
  function f(w) {
    const b = w[e];
    !b || !b._windowed || !(b._declaredTotal >= 0) || b._cache.setGrandTotal(b._declaredTotal);
  }
  const g = {
    "data-ashlar-table": { prop: "name", type: "string", read: Q, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: Ct, effect: o, description: "Enables row selection check controls" },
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
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: l, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: f, description: "Declared unfiltered grand total for a windowed table" }
  }, u = Y(g), h = /* @__PURE__ */ Object.create(null);
  function v(w) {
    if (typeof Intl > "u") return null;
    const b = Z(w) || "";
    return h[b] ?? (h[b] = new Intl.Collator(b || void 0, { sensitivity: "base" }));
  }
  function m(w, b) {
    if (!w) return;
    if (b == null || isNaN(b)) {
      w.removeAttribute("data-ashlar-value"), "value" in w && w.tagName === "DATA" && (w.value = ""), w.ashlarNumber ? w.ashlarNumber.value = NaN : w.textContent = "";
      return;
    }
    const T = String(b);
    w.setAttribute("data-ashlar-value", T), "value" in w && w.tagName === "DATA" && (w.value = T), w.ashlarNumber ? w.ashlarNumber.value = b : w.textContent = T;
  }
  function p(w, b, T) {
    if (T === null) {
      if (!w.hasAttribute(b)) return;
      w.removeAttribute(b);
    } else {
      if (w.getAttribute(b) === T) return;
      w.setAttribute(b, T);
    }
    b === "value" && "value" in w && (w.value = T === null ? "" : T);
  }
  function A(w) {
    return w.id == null ? null : String(w.id);
  }
  function S(w) {
    const b = [];
    for (let T = w.firstElementChild; T; T = T.nextElementSibling)
      T._ashlarBindings && T._ashlarRecord && b.push(T);
    return b;
  }
  function C(w) {
    const b = Vt();
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      L.style.display !== "none" && b.add(A(L._ashlarRecord), L);
    }
    return b;
  }
  function R(w) {
    const b = Vt(), T = /* @__PURE__ */ new Map();
    for (let L = w.firstElementChild; L; L = L.nextElementSibling)
      L._ashlarHtml !== void 0 && (L._ashlarHtmlKey !== null ? b.add(L._ashlarHtmlKey, L) : L._ashlarRecord && T.set(L._ashlarRecord, L));
    return { keyed: b, unkeyed: T };
  }
  function y(w) {
    const b = document.createElement("tbody");
    return b.innerHTML = w.html, b.firstElementChild;
  }
  function _(w) {
    const b = document.createElement("tr");
    b.className = "ashlar-table__spacer", b.setAttribute("aria-hidden", "true");
    const T = document.createElement("td");
    return T.setAttribute("colspan", w), T.style.padding = "0", T.style.border = "none", b.appendChild(T), b;
  }
  function E(w) {
    this.dom = w, this._authoredVisibility = /* @__PURE__ */ new Map(), X(this, w, u), this.table = w.querySelector("table"), this.tbody = w.querySelector("[data-ashlar-table-body]") || w.querySelector("tbody"), this.thead = w.querySelector("thead");
    const b = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = b ? Array.from(b.querySelectorAll("th")) : [], this._totalSpan = w.querySelector("[data-ashlar-table-total]"), this._filteredSpan = w.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== w ? this._filteredSpan.parentElement : null), this._selectedSpan = w.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== w ? this._selectedSpan.parentElement : null), this._loadingIndicator = w.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && ot(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = w.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const T = this;
    return this._onSetSearch = function(L) {
      const k = (L.detail && L.detail.query != null ? L.detail.query : L.detail && L.detail.term != null ? L.detail.term : "").trim();
      if (T.isDataDriven)
        T.currentSearch = k, q(w, "ashlar-table:search", {
          table: T.name,
          query: T.currentSearch
        }), T._requestData();
      else {
        const x = k.toLowerCase();
        if (x === T._searchTerm) return;
        T._searchTerm = x, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), q(w, "ashlar-table:filter", {
          term: T._searchTerm,
          matched: T._filteredData.length,
          total: T._data.length
        });
      }
    }, w.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(L) {
      L.preventDefault(), T._onSetSearch(L);
    }, w.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      T.isDataDriven ? (T.currentFilters = {}, T.currentSearch = "", q(w, "ashlar-table:clear-filters", { table: T.name }), T._requestData()) : (T._searchTerm = "", T._columnFilters = {}, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), q(w, "ashlar-table:filter", {
        term: "",
        matched: T._filteredData.length,
        total: T._data.length
      }));
    }, w.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      T._selectableActive && (T.selectedIds = Xe(T.selectedIds, Array.from(T.selectedIds), !1), T.selectedCount = 0, T._restoreSelection(), T._updateFooter(), q(w, "ashlar-table:select", { table: T.name, selectedIds: T.selectedIds, count: 0 }));
    }, w.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(w) {
    const b = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const k = L.detail || {};
      if (T.getAttribute("data-ashlar-table-source") !== b._boundSource || jt(b, k)) return;
      const x = k.data || [], D = k.total != null ? k.total : x.length;
      if (b._hasInitialSeed && !b.isLoaded && x.length === 0 && D === 0)
        return;
      const O = typeof k.search == "string" ? k.search : b.currentSearch;
      if (b._windowed) {
        b._cache.ingest(k) && (b._resultSearch = O, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), b._loadingIndicator && ot(b._authoredVisibility, b._loadingIndicator, !0));
        return;
      }
      b._resultSearch = O, b._data = x, b._lastTotal = D, b._lastFiltered = k.filtered != null ? k.filtered : b._data.length, b.totalCount = b._lastTotal, b.visibleCount = b._lastFiltered, b.isLoaded = !0, b._initialLoaded = !0, b._hasInitialSeed = !1, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), b._loadingIndicator && ot(b._authoredVisibility, b._loadingIndicator, !0), b._vStart = -1, b._vEnd = -1, b._applyFilterAndSort(), b._render(), b._updateFooter(), q(T, "ashlar-table:rendered", {
        table: b.name,
        total: b.totalCount,
        visible: b.visibleCount
      });
    }, T.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (T.getAttribute("data-ashlar-table-source") !== b._boundSource || jt(b, L.detail)) return;
      const k = !!(L.detail && L.detail.loading);
      k && b._windowed && b._initialLoaded || (T.classList.toggle("ashlar-table--loading", k), T.setAttribute("aria-busy", k ? "true" : "false"), k && !b._initialLoaded && (b.isLoaded = !1, b._showLoadingState()), b._loadingIndicator && ot(b._authoredVisibility, b._loadingIndicator, !(k && b._initialLoaded)));
    }, T.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      b._windowed && b._cache.revalidate();
    }, T.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(L) {
      T.getAttribute("data-ashlar-table-source") !== b._boundSource || jt(b, L.detail) || b._windowed && b._cache.release(L.detail && L.detail.offset);
    }, T.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      b._windowed && b._requestData();
    }, T.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), b.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, b._requestData());
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(L) {
      if (L.target.closest("[data-ashlar-table-row-select]") || L.target.closest("[data-ashlar-table-row-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const k = L.target.closest("[data-ashlar-table-row]");
      if (!k) return;
      const x = k.getAttribute("data-ashlar-table-row-id"), D = k._ashlarRecord || {};
      q(T, "ashlar-table:row-click", {
        table: b.name,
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
        table: b.name,
        id: O,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), w && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), T.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!b.dom[e] || !document.contains(b.dom) || T.getAttribute("data-ashlar-table-source") !== b._boundSource)) {
        if (b._windowed) {
          b._kickWindowInitial();
          return;
        }
        q(T, "ashlar-table:request-data", {
          queryGen: b._queryGen,
          table: b.name,
          sort: b.currentSort,
          filters: b.currentFilters,
          search: b.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      b.tbody.rows.length > 0 && (b._emptyTbodyObserver.disconnect(), b._emptyTbodyObserver = null, b._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(L) {
      if (!L.detail || L.detail.column == null && L.detail.field == null) return;
      L.preventDefault();
      const k = L.detail.direction === "none" ? null : L.detail.direction;
      let x = L.detail.column;
      if (x == null && L.detail.field != null) {
        for (let D = 0; D < b.ths.length; D++)
          if (b.ths[D].getAttribute("data-ashlar-table-col") === L.detail.field) {
            x = D;
            break;
          }
      }
      b._sortCol = k === null || x == null ? -1 : x, b._sortDir = k, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), q(T, "ashlar-table:sorted", {
        column: x,
        direction: L.detail.direction,
        matched: b._filteredData.length,
        total: b._data.length
      });
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const k = L.detail.key, x = L.detail.values || [];
      if (k) {
        if (x.length === 0)
          delete b._columnFilters[k];
        else {
          const D = [];
          for (let O = 0; O < x.length; O++)
            D.push(x[O].toLowerCase());
          b._columnFilters[k] = D;
        }
        b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), q(T, "ashlar-table:filter", {
          term: b._searchTerm,
          matched: b._filteredData.length,
          total: b._data.length
        });
      }
    }, T.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype._syncSource = function() {
    const w = this.dom.getAttribute("data-ashlar-table-source");
    w !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(b) {
      return b.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = w, this.isDataDriven = w !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), ot(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && yt(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, E.prototype._parseRows = function() {
    const w = this.tbody.rows, b = this.ths;
    this._data = [], w.length > 0 && (this._rowHeight = w[0].offsetHeight || 40), this._lockColumnWidths();
    for (let T = 0; T < w.length; T++) {
      const L = w[T], k = [], x = [], D = [];
      for (let H = 0; H < L.cells.length; H++) {
        const U = L.cells[H], K = U.textContent.trim();
        k[H] = wt(U), x[H] = K.toLowerCase(), U.querySelector("[data-ashlar-table-row-action]") || D.push(K.toLowerCase());
      }
      let O = null;
      if (this.isDataDriven) {
        O = {};
        const H = L.getAttribute("data-ashlar-table-row-id");
        H != null && (O.id = H);
        for (let U = 0; U < b.length; U++) {
          const K = b[U].getAttribute("data-ashlar-table-col");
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
    const w = this._data || [], b = this._searchTerm, T = b ? b.split(/\s+/).filter(Boolean) : [], L = this._columnFilters || {}, k = Object.keys(L), x = k.length > 0, D = {};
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
    if (T.length === 0 && !x ? this._filteredData = w.slice() : this._filteredData = w.filter(function(O) {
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
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = v(this.dom), H = this._filteredData.map(function(K) {
        return K.values ? K.values[O] : void 0;
      }), U = Fe(H);
      this._filteredData.sort(function(K, V) {
        const J = K.values ? K.values[O] : void 0, tt = V.values ? V.values[O] : void 0;
        return Pe(J, tt, U, P) * F;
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
    const b = this.dom ? this.dom.clientWidth : 0, T = this.ths.map(function(D) {
      return D.offsetWidth;
    }), L = T.reduce(function(D, O) {
      return D + O;
    }, 0), k = b > 0 && L > 0 && L <= b + 1, x = document.createElement("colgroup");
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
        const w = this._lastTotal, b = this.visibleCount;
        if (w === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || b === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > Ce ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const w = this._filteredData.length;
        w === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : w > Ce ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this, b = this.table && this.table.parentElement || this.tbody, T = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || T.length > 0 && !T[0].html && !T[0].el) {
      const L = this._rowsFor(T);
      Le(b, function() {
        yt(w.tbody, L);
      }), this._selectable && this._updateSelectAll();
    } else {
      const L = [];
      for (let k = 0; k < T.length; k++) {
        const x = T[k].el || y(T[k]);
        x && (T[k].el = x, x._ashlarRecord = T[k], L.push(x));
      }
      Le(b, function() {
        yt(w.tbody, L);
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
        let b = null;
        this.isDataDriven && this._data.length > 0 && (b = this._buildRow(this._data[0])), b && this.tbody && (this.tbody.appendChild(b), this._rowHeight = b.offsetHeight || 40, b.remove());
      }
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = jr({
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
    const b = [], T = Array.from(w.querySelectorAll("[data-ashlar-table-cell-attr]"));
    w.hasAttribute("data-ashlar-table-cell-attr") && T.push(w);
    for (let L = 0; L < T.length; L++) {
      const k = T[L].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let x = 0; x < k.length; x++) {
        const D = k[x].trim().split(":");
        if (D.length !== 2) continue;
        const O = D[1].trim();
        if (De(O)) {
          j('[ashlar-table] Refusing to bind unsafe attribute "' + O + '" in data-ashlar-table-cell-attr', T[L]);
          continue;
        }
        const F = T[L].getAttribute(O);
        b.push({ el: T[L], field: D[0].trim(), attr: O, base: F, last: F });
      }
    }
    return w._ashlarBindings = { tokens: Cr(w), cellAttrs: b }, w._ashlarBindings;
  }, E.prototype._hasRowTemplate = function() {
    const w = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(w + ", template[data-ashlar-table-row]") || document.querySelector(w));
  }, E.prototype._cloneRow = function() {
    let w = rt(this.dom, this.name + "-row", "ashlar-table");
    if (!w) {
      const T = this.dom.querySelector("template[data-ashlar-table-row]");
      T && (w = document.importNode(T.content, !0));
    }
    const b = w ? w.querySelector("[data-ashlar-table-row]") || w.firstElementChild : null;
    return b && this._compileRowBindings(b), b;
  }, E.prototype._createTemplateRow = function() {
    const w = this._cloneRow();
    return !w && vt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), w;
  }, E.prototype._updateRow = function(w, b) {
    b && (w._ashlarBindings || this._compileRowBindings(w), this._bindRow(w, b));
  }, E.prototype._bindRow = function(w, b) {
    w._ashlarRecord = b;
    const T = w._ashlarBindings;
    if (T) {
      Ze(T.tokens, b);
      for (let k = 0; k < T.cellAttrs.length; k++) {
        const x = T.cellAttrs[k], D = b[x.field], O = D == null ? x.base : String(D);
        if (Oe(x.attr) && O !== null && !Ft(O, x.attr)) {
          x.last !== lr && j('[ashlar-table] Refusing unsafe URL for "' + x.attr + '" in data-ashlar-table-cell-attr', x.el), x.last = lr, x.el.hasAttribute(x.attr) && x.el.removeAttribute(x.attr);
          continue;
        }
        O !== x.last && (x.last = O, p(x.el, x.attr, O));
      }
      if (T.tokens.texts.length === 0 && T.tokens.attrs.length === 0) {
        T.columns ?? (T.columns = this.ths.flatMap(function(k, x) {
          const D = k.getAttribute("data-ashlar-table-col"), O = w.cells[x];
          return D && O ? [{ field: D, cell: O, initial: Array.from(O.childNodes, function(F) {
            return F.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const k of T.columns) {
          const x = b[k.field], D = x == null ? null : String(x);
          D !== k.last && (k.last = D, D !== null ? k.cell.textContent = D : k.cell.replaceChildren(...k.initial.map(function(O) {
            return O.cloneNode(!0);
          })));
        }
      }
    }
    const L = b.id == null ? null : String(b.id);
    if (p(w, "data-ashlar-table-row-id", L), this._selectable) {
      const k = L !== null && this.selectedIds.has(L);
      w.classList.toggle("ashlar-row-selected", k);
      const x = w.querySelector("[data-ashlar-table-row-select]");
      x && x.checked !== k && (x.checked = k);
    }
  }, E.prototype._ensureSpacers = function(w) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(w) && (this._topTd.setAttribute("colspan", w), this._bottomTd.setAttribute("colspan", w));
      return;
    }
    this._topSpacer = _(w), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = _(w), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(w, b) {
    this._topTd.style.height = w > 0 ? w + "px" : "0px", this._topSpacer.style.display = w > 0 ? "" : "none", this._bottomTd.style.height = b > 0 ? b + "px" : "0px", this._bottomSpacer.style.display = b > 0 ? "" : "none";
  }, E.prototype._growPool = function(w) {
    for (; this._rowPool.length < w; ) {
      const b = this._createTemplateRow();
      if (!b) break;
      this._rowPool.push(b), this.tbody.insertBefore(b, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(w, b, T) {
    const L = Math.min(T, w.length - b), k = S(this.tbody), x = C(k), D = [], O = [], F = /* @__PURE__ */ new Set();
    for (let K = 0; K < L; K++) {
      const V = A(w[b + K]);
      D.push(V);
      const J = x.take(V);
      J && F.add(J), O.push(J);
    }
    Ae("ashlar-table", this.name, D, this.tbody);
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
    this._rowPool = U, yt(this.tbody, [this._topSpacer].concat(U, [this._bottomSpacer]));
  }, E.prototype._showServerRows = function(w) {
    const b = new Map(this._rowPool.map(function(T) {
      return [T._ashlarRecord, T];
    }));
    this._rowPool = w.map(function(T) {
      const L = T.el || b.get(T) || y(T);
      return L && (T.el = L, L._ashlarRecord = T), L;
    }).filter(Boolean), yt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(w) {
    const b = this._rowPool, T = Math.abs(w);
    if (!(T === 0 || T >= b.length))
      if (w > 0) {
        const L = b.splice(0, T);
        for (let k = 0; k < T; k++) this.tbody.insertBefore(L[k], this._bottomSpacer);
        b.push(...L);
      } else {
        const L = b.splice(b.length - T, T), k = b[0];
        for (let x = 0; x < T; x++) this.tbody.insertBefore(L[x], k);
        b.unshift(...L);
      }
  }, E.prototype._renderVirtual = function() {
    const w = this._filteredData, b = w.length;
    if (!this._rowHeight || !b) return;
    const T = this._scroll.metrics();
    let L = T.offset;
    if (this._vResized) {
      this._vResized = !1;
      const J = this._vEnd - this._vStart, tt = this._rowPool && this._rowPool[J - 1], _t = tt ? (tt.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / J : 0;
      _t && _t !== this._rowHeight && (this._rowHeight = _t, this._vStart = -1, this._vTop > 0 && (L = this._vTop * _t));
    }
    const k = this._rowHeight;
    this._vTop = L / k;
    const x = rn(L, T.height, k, b), D = x.start, O = x.end;
    if (D === this._vStart && O === this._vEnd) return;
    const F = this._vStart, P = F >= 0;
    this._vStart = D, this._vEnd = O;
    const H = this.ths.length || 1, U = O - D;
    this._ensureSpacers(H), this._rowPool || (this._rowPool = []);
    const K = this._hasInitialSeed, V = !K && !this._hasRowTemplate();
    if (K)
      this._showServerRows(w.slice(D, O)), this._setSpacers(x.topPadding, x.bottomPadding);
    else if (V)
      this._setSpacers(x.topPadding, x.bottomPadding), this._rowPool = this._rowsFor(w.slice(D, O), H), yt(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      P ? (this._growPool(U), this._shiftRowPool(D - F)) : this._assignPool(w, D, U), this._setSpacers(x.topPadding, x.bottomPadding);
      for (let J = 0; J < this._rowPool.length; J++) {
        const tt = this._rowPool[J], _t = D + J;
        if (J < U && _t < b) {
          tt.style.display && (tt.style.display = "");
          const Pt = w[_t];
          if (P && tt._ashlarRecord === Pt) continue;
          this._updateRow(tt, Pt);
        } else tt.style.display !== "none" && (tt.style.display = "none");
      }
    }
    this._selectable && (K ? this._restoreSelection() : this._updateSelectAll()), L !== T.offset && this._scroll.scrollBy(L - T.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let b = null, T = rt(this.dom, this.name + "-loading", "ashlar-table") || rt(this.dom, "table-loading", "ashlar-table");
    if (!T) {
      const L = this.dom.querySelector("template[data-ashlar-table-loading]");
      L && (T = document.importNode(L.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        b = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(w)), L.appendChild(T);
        const k = document.createElement("tr");
        k.appendChild(L), b = k;
      }
    b ? (b.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(b)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let b = null, T = null;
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
        b = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(w)), L.appendChild(T);
        const k = document.createElement("tr");
        k.appendChild(L), b = k;
      }
    b ? (b.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(b)) : this.tbody.replaceChildren(), q(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._markHtmlRow = function(w, b) {
    if (w._ashlarRecord = b, b.id != null && p(w, "data-ashlar-table-row-id", String(b.id)), this._selectable) {
      const T = w.getAttribute("data-ashlar-table-row-id"), L = T !== null && this.selectedIds.has(T);
      w.classList.toggle("ashlar-row-selected", L);
      const k = w.querySelector("[data-ashlar-table-row-select]");
      k && k.checked !== L && (k.checked = L);
    }
  }, E.prototype._buildRow = function(w) {
    if (this._hasRowTemplate()) {
      const b = this._cloneRow();
      if (b)
        return this._bindRow(b, w), b;
    }
    if (w && w.html) {
      const b = y(w);
      return b && (b._ashlarHtml = w.html, b._ashlarHtmlKey = Ee(w, "data-ashlar-table-row-id"), this._markHtmlRow(b, w)), b;
    }
    return vt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, E.prototype._rowsFor = function(w, b) {
    const T = this._hasRowTemplate(), L = T ? C(S(this.tbody)) : null, k = T ? null : R(this.tbody), x = [], D = [];
    let O = !1;
    for (let F = 0; F < w.length; F++) {
      const P = w[F];
      if (P === null) {
        D.push(this._buildPlaceholderRow(b));
        continue;
      }
      if (T) {
        const H = A(P);
        x.push(H);
        let U = L.take(H);
        U ? this._bindRow(U, P) : U = this._buildRow(P), U && D.push(U);
      } else if (P && P.html) {
        const H = Ee(P, "data-ashlar-table-row-id");
        x.push(H);
        let U = null;
        if (H !== null) {
          const K = k.keyed.take(H);
          K && K._ashlarHtml === P.html && (U = K);
        } else {
          const K = k.unkeyed.get(P);
          K && K._ashlarHtml === P.html && (k.unkeyed.delete(P), U = K);
        }
        U || (U = y(P), U && (U._ashlarHtml = P.html, U._ashlarHtmlKey = H)), U && (this._markHtmlRow(U, P), D.push(U));
      } else O || (O = !0, vt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return Ae("ashlar-table", this.name, x, this.tbody), D;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    br(this, "ashlar-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const w = this, b = this.dom;
    this._onCacheChange = function() {
      w._cache !== T || b.getAttribute("data-ashlar-table-source") !== w._boundSource || (w.totalCount = w._cache.grandTotal, w.visibleCount = w._cache.logicalTotal, w._lastTotal = w._cache.grandTotal, w.isLoaded = !0, w._initialLoaded = !0, w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(b, "ashlar-table:rendered", {
        table: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      }));
    }, this._renderBatch = Mt(this._onCacheChange);
    const T = this._cache = Hr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, k, x) {
        b.getAttribute("data-ashlar-table-source") === w._boundSource && q(b, "ashlar-table:request-data", {
          table: w.name,
          sort: L.sort,
          filters: L.filters,
          search: L.search,
          offset: k,
          limit: x,
          queryGen: w._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && ot(this._authoredVisibility, this._selectAllCheckbox, !0);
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
    const w = this._cache.peek(), b = w ? this._buildRow(w) : null;
    if (!b || !this.tbody) return 0;
    this.tbody.appendChild(b);
    const T = b.offsetHeight || 40;
    return b.remove(), T;
  }, E.prototype._buildPlaceholderRow = function(w) {
    const b = document.createElement("tr");
    b.className = "ashlar-table__placeholder", b.setAttribute("aria-hidden", "true"), b.style.height = this._rowHeight + "px";
    const T = document.createElement("td");
    return T.setAttribute("colspan", w), b.appendChild(T), b;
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
    const b = w.logicalTotal;
    if (!this._rowHeight || !b) return;
    const T = this._scroll.metrics(), L = rn(T.offset, T.height, this._rowHeight, b);
    if (L.start === this._vStart && L.end === this._vEnd) return;
    this._vStart = L.start, this._vEnd = L.end;
    const k = this.ths.length || 1, x = [];
    for (let D = L.start; D < L.end; D++) x.push(w.has(D) ? w.get(D) : null);
    this._ensureSpacers(k), this._setSpacers(L.topPadding, L.bottomPadding), yt(this.tbody, [this._topSpacer].concat(this._rowsFor(x, k), [this._bottomSpacer])), this._lockColumnWidths(), w.ensure(L.start, L.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ashlar-table-row]"), b = [];
    for (let L = 0; L < w.length; L++) {
      const k = w[L].getAttribute("data-ashlar-table-row-id");
      k != null && b.push(k);
    }
    const T = as(b, this.selectedIds);
    this._selectAllCheckbox.checked = T.isAllSelected, this._selectAllCheckbox.indeterminate = T.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let b = 0; b < w.length; b++) {
      const T = w[b].getAttribute("data-ashlar-table-row-id"), L = T != null && this.selectedIds.has(T);
      w[b].classList.toggle("ashlar-row-selected", L);
      const k = w[b].querySelector("[data-ashlar-table-row-select]");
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
    const w = this;
    if (this._onSelectionChange = function(b) {
      const T = b.target.closest("[data-ashlar-table-row-select]");
      if (!T) return;
      const L = T.closest("[data-ashlar-table-row]");
      if (!L) return;
      const k = L.getAttribute("data-ashlar-table-row-id");
      if (k == null) {
        T.checked = !1;
        return;
      }
      w.selectedIds = or(w.selectedIds, k, T.checked), L.classList.toggle("ashlar-row-selected", T.checked), w.selectedCount = w.selectedIds.size, w._updateSelectAll(), w._updateFooter(), q(w.dom, "ashlar-table:select", {
        table: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const b = document.createElement("input");
      b.type = "checkbox";
      const T = w.dom.querySelector('[data-ashlar-table-dict="select-all"]'), L = w.dom.getAttribute("data-ashlar-table-select-all-label") || (T ? T.textContent.trim() : null) || "Select all";
      b.setAttribute("aria-label", L), this._selectAllCheckbox.appendChild(b), this._selectAllCheckbox = b, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const b = w._selectAllCheckbox.checked, T = w.tbody ? w.tbody.querySelectorAll("[data-ashlar-table-row]") : [], L = [];
      for (let k = 0; k < T.length; k++) {
        const x = T[k].getAttribute("data-ashlar-table-row-id"), D = T[k].querySelector("[data-ashlar-table-row-select]");
        x != null && (L.push(x), T[k].classList.toggle("ashlar-row-selected", b), D && (D.checked = b));
      }
      w.selectedIds = Xe(w.selectedIds, L, b), w.selectedCount = w.selectedIds.size, q(w.dom, "ashlar-table:select-all", {
        table: w.name,
        selected: b
      }), q(w.dom, "ashlar-table:select", {
        table: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedCount
      }), w._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ot(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const b = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let T = 0; T < b.length; T++) {
        const L = b[T].querySelector("[data-ashlar-table-row-select]"), k = b[T].getAttribute("data-ashlar-table-row-id");
        L && L.checked && k != null && (w.selectedIds = or(w.selectedIds, k, !0), b[T].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Wt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = Xe(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let b = 0; b < w.length; b++) {
          w[b].classList.remove("ashlar-row-selected");
          const T = w[b].querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      for (let w = 0; w < this._data.length; w++) {
        const b = this._data[w] && this._data[w].el;
        if (b) {
          b.classList.remove("ashlar-row-selected");
          const T = b.querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, E.prototype._updateFooter = function() {
    let w = 0, b = 0;
    this.isDataDriven ? (w = this._lastTotal != null ? this._lastTotal : this._data.length, b = this.visibleCount) : (w = this._data.length, b = this._filteredData.length);
    const T = b < w;
    if (this._totalSpan && m(this._totalSpan, w), this._filteredSpan && m(this._filteredSpan, T ? b : null), this._filteredWrap && ot(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      m(this._selectedSpan, L > 0 ? L : null), this._selectedWrap && ot(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const w = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), w && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const b of Array.from(this._authoredVisibility.keys())) Wt(this._authoredVisibility, b);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, E, "ashlar-table", {
    attributes: g
  });
})();
(function() {
  const t = "data-ashlar-table-coordinator", e = "ashlarTableCoordinator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(f) {
    if (f.key !== "/" || f.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const g = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!g) return;
    const u = g.tagName === "INPUT" || g.tagName === "TEXTAREA" ? g : g.querySelector('input[type="search"], input[type="text"], input');
    u && (f.preventDefault(), u.focus());
  });
  function a(f) {
    return !(f.hasAttribute("data-ashlar-search-hide") || f.hasAttribute("data-ashlar-filter-hide") || f.hidden || f.classList && f.classList.contains("hidden") || f.style && f.style.display === "none");
  }
  function c(f) {
    if (f._emptyEl) return f._emptyEl;
    const g = f.dom.querySelector("template[data-ashlar-table-empty]");
    if (!g) return null;
    const u = g.content.firstElementChild;
    if (!u) return null;
    const h = document.importNode(u, !0);
    h.setAttribute("data-ashlar-table-empty", ""), h.classList.add("hidden"), h.hidden = !0;
    const v = f.dom.querySelector("table");
    return v ? ((v.closest(".table-container") || v).insertAdjacentElement("afterend", h), f._emptyEl = h, h) : null;
  }
  function d(f) {
    const g = f.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ashlar-table") || g.parentElement && g.parentElement.hasAttribute("data-ashlar-table") || !f.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const h = c(f);
    if (!h) return;
    const v = g.querySelectorAll("tbody tr");
    let m = !1;
    for (let A = 0; A < v.length; A++) {
      const S = v[A];
      if (!S.hasAttribute("data-ashlar-table-empty") && a(S)) {
        m = !0;
        break;
      }
    }
    v.length > 0 && !m ? (h.classList.remove("hidden"), h.hidden = !1) : (h.classList.add("hidden"), h.hidden = !0);
  }
  function i(f) {
    const g = f.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ashlar-table") || g.parentElement && g.parentElement.hasAttribute("data-ashlar-table") || !f.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const h = g.querySelector("tbody") || g, v = new MutationObserver(function() {
      d(f);
    });
    v.observe(h, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), f._emptyObserver = v, d(f);
  }
  function o(f) {
    return this.dom = f, this._emptyEl = null, this._emptyObserver = null, l(this), i(this), this;
  }
  function s(f, g) {
    const u = g ? '[data-ashlar-search-for="' + g + '"]' : "[data-ashlar-search-for]", h = f.querySelector(u) || document.querySelector(u);
    return h ? h.tagName === "INPUT" || h.tagName === "TEXTAREA" ? h : h.querySelector("input, textarea") : null;
  }
  function r(f, g) {
    if (g) {
      const h = f.querySelectorAll('[data-ashlar-filter="' + g + '"]');
      if (h.length > 0) return h;
      const v = document.querySelectorAll('[data-ashlar-filter="' + g + '"]');
      if (v.length > 0) return v;
    }
    const u = f.querySelectorAll("[data-ashlar-filter]");
    return u.length > 0 ? u : document.querySelectorAll("[data-ashlar-filter]");
  }
  function l(f) {
    const g = f.dom;
    function u(h) {
      const v = h.target;
      if (v && v.hasAttribute && (v.hasAttribute("data-ashlar-table") || v.tagName === "TABLE")) return v;
      const m = h.detail && h.detail.targetId || v && v.id;
      if (!m) return null;
      const p = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(m) : m.replace(/(["\\])/g, "\\$1");
      return g.querySelector('[data-ashlar-table-source="' + p + '"]') || g.querySelector('[data-ashlar-table="' + p + '"]') || (g.id === m ? g : null) || document.getElementById(m);
    }
    f._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ashlar-table never sets this class itself.
      filter: function(h) {
        if (!h.detail) return;
        const v = u(h);
        if (!v) return;
        const m = h.detail.key, p = h.detail.values || [], A = v.querySelectorAll("th");
        for (let S = 0; S < A.length; S++)
          if ((A[S].getAttribute("data-ashlar-table-filter-col") || A[S].getAttribute("data-ashlar-filter-col") || A[S].getAttribute("data-ashlar-filter-key") || A[S].getAttribute("data-ashlar-field")) === m) {
            const R = A[S].querySelector("[data-ashlar-table-col-filter]");
            R && R.classList.toggle("ashlar-filter-active", p.length > 0);
            break;
          }
        d(f);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(h) {
        const v = h.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!v) return;
        const m = v.closest("[data-ashlar-table], table") || g.querySelector("[data-ashlar-table], table");
        if (!m) return;
        const p = m.ashlarTable && m.ashlarTable.name || m.id, A = m.querySelectorAll("th");
        for (let _ = 0; _ < A.length; _++) {
          const E = A[_].querySelector("[data-ashlar-table-col-filter]");
          E && E.classList.remove("ashlar-filter-active");
        }
        const S = m.getAttribute("data-ashlar-table-source") || m.id, C = S ? document.getElementById(S) || g.querySelector('[data-ashlar-data-coordinator="' + S + '"]') : null;
        if (C && C.hasAttribute("data-ashlar-search"))
          C.setAttribute("data-ashlar-search", "");
        else {
          const _ = s(g, S);
          _ && _.value !== "" && (_.value = "", _.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const R = C && C.hasAttribute("data-ashlar-data-coordinator") ? C : C && C.closest ? C.closest("[data-ashlar-data-coordinator]") : null;
        R && R.getAttribute("data-ashlar-data-coordinator-search") && R.setAttribute("data-ashlar-data-coordinator-search", "");
        const y = r(g, S);
        for (let _ = 0; _ < y.length; _++) {
          const E = y[_].querySelector("[data-ashlar-filter-reset]");
          if (!E) continue;
          const w = y[_].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!E.checked || w) && (E.checked = !0, E.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        m.ashlarTable && !m.hasAttribute("data-ashlar-table-source") && q(m, "ashlar-table:request-clear-filters", { table: p }), d(f);
      }
    }, g.addEventListener("ashlar-filter:change", f._handlers.filter), g.addEventListener("click", f._handlers.clear);
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, z(t, e, o, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(y) {
    var _;
    (_ = y[e]) == null || _._syncSource();
  }
  function o(y) {
    const _ = y[e];
    _ && (_._selectable ? _._enableSelection() : _._disableSelection());
  }
  function s(y) {
    const _ = y[e];
    if (!_ || !_.isDataDriven || y.getAttribute("data-ashlar-list-source") !== _._boundSource) return;
    const E = y.hasAttribute("data-ashlar-list-window");
    E && !_._windowed ? (_._queryGen++, _._data = [], _._filteredData = [], _._hasInitialSeed = !1, _._enterWindowedMode(), _._kickWindowInitial()) : !E && _._windowed ? _._exitWindowedMode() : E && _._windowed && _._cache.configure({ windowSize: _._windowSize });
  }
  function r(y) {
    const _ = y[e];
    !_ || !_.isDataDriven || !_._windowed || !_._cache || _._cache.configure({ pageSize: _._windowPage });
  }
  function l(y) {
    const _ = y[e];
    !_ || !_.isDataDriven || !_._windowed || !_._cache || _._cache.configure({ threshold: _._windowThreshold });
  }
  function f(y) {
    const _ = y[e];
    !_ || !_.isDataDriven || !_._windowed || !_._cache || !(_._declaredTotal >= 0) || _._cache.setGrandTotal(_._declaredTotal);
  }
  const g = {
    "data-ashlar-list": { prop: "name", type: "string", read: Q, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: Ct, effect: o, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: l, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: f, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, u = Y(g);
  function h(y, _) {
    if (y == null || isNaN(y)) return "";
    try {
      return new Intl.NumberFormat(Z(_)).format(y);
    } catch {
      return String(y);
    }
  }
  function v(y) {
    if (!y) return 0;
    const _ = getComputedStyle(y), E = parseFloat(_.marginTop) || 0, w = parseFloat(_.marginBottom) || 0;
    return y.offsetHeight + E + w;
  }
  function m(y) {
    return Array.from(y.children).filter((_) => _.tagName === "TEMPLATE");
  }
  function p(y) {
    return Array.from(y.children).filter((_) => _.tagName !== "TEMPLATE" && !_.classList.contains("ashlar-list__spacer"));
  }
  function A(y) {
    return y.id == null ? null : String(y.id);
  }
  function S(y, _) {
    let E = null;
    for (const w in _)
      (!(w in y) || y[w] !== _[w]) && (E || (E = {}), E[w] = _[w]);
    for (const w in y)
      if (!(w in _) || _[w] === void 0 && y[w] !== void 0) return !1;
    return E;
  }
  function C(y, _) {
    if (!y || !_ || typeof _ != "object") return !1;
    for (const E in _)
      if (E !== "html" && _[E] != null != (y[E] != null))
        return !1;
    for (const E in y)
      if (E !== "html" && _[E] != null != (y[E] != null))
        return !1;
    return !0;
  }
  function R(y) {
    this.dom = y, this._authoredVisibility = /* @__PURE__ */ new Map(), X(this, y, u), this.tbody = y.querySelector("[data-ashlar-list-body]") || y, this._boundSource = y.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = y.querySelector("[data-ashlar-list-total]"), this._filteredSpan = y.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== y ? this._filteredSpan.parentElement : null), this._selectedSpan = y.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== y ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const _ = this;
    return this._onSetSearch = function(E) {
      const w = (E.detail && E.detail.query != null ? E.detail.query : E.detail && E.detail.term != null ? E.detail.term : "").trim();
      if (_.isDataDriven)
        _.currentSearch = w, q(y, "ashlar-list:search", {
          list: _.name,
          query: _.currentSearch
        }), _._requestData();
      else {
        const b = w.toLowerCase();
        if (b === _._searchTerm) return;
        _._searchTerm = b, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(y, "ashlar-list:filter", {
          term: _._searchTerm,
          matched: _._filteredData.length,
          total: _._data.length
        });
      }
    }, y.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(E) {
      E.preventDefault(), _._onSetSearch(E);
    }, y.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      _.isDataDriven ? (_.currentFilters = {}, _.currentSearch = "", q(y, "ashlar-list:clear-filters", { list: _.name }), _._requestData()) : (_._searchTerm = "", _._filters = {}, _._sortField = null, _._sortDir = null, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(y, "ashlar-list:filter", {
        term: "",
        matched: _._filteredData.length,
        total: _._data.length
      }));
    }, y.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      _._selectableActive && (_.selectedIds.clear(), _._restoreSelection(), _._updateFooter(), q(y, "ashlar-list:select", { list: _.name, selectedIds: _.selectedIds, count: 0 }));
    }, y.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = p(this.tbody)), this._bindSourceMode(!0), this;
  }
  R.prototype._bindSourceMode = function(y) {
    const _ = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(w) {
      const b = w.detail || {};
      if (E.getAttribute("data-ashlar-list-source") !== _._boundSource || jt(_, b)) return;
      const T = b.data || [], L = b.total != null ? b.total : T.length;
      if (_._hasInitialSeed && !_.isLoaded && T.length === 0 && L === 0)
        return;
      const k = typeof b.search == "string" ? b.search : _.currentSearch;
      if (_._windowed) {
        _._cache.ingest(b) && (_._resultSearch = k, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"));
        return;
      }
      _._resultSearch = k, _._data = T, _._lastTotal = L, _._lastFiltered = b.filtered != null ? b.filtered : _._data.length, _.totalCount = _._lastTotal, _.visibleCount = _._lastFiltered, _.isLoaded = !0, _._initialLoaded = !0, _._hasInitialSeed = !1, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"), _._vStart = -1, _._vEnd = -1, _._applyFilterAndSort(), _._render(), _._updateFooter(), q(E, "ashlar-list:rendered", {
        list: _.name,
        total: _.totalCount,
        visible: _.visibleCount
      });
    }, E.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(w) {
      if (E.getAttribute("data-ashlar-list-source") !== _._boundSource || jt(_, w.detail)) return;
      const b = !!(w.detail && w.detail.loading);
      b && _._windowed && _._initialLoaded || (E.classList.toggle("ashlar-list--loading", b), E.setAttribute("aria-busy", b ? "true" : "false"), b && !_._initialLoaded && (_.isLoaded = !1));
    }, E.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(w) {
      E.getAttribute("data-ashlar-list-source") !== _._boundSource || jt(_, w.detail) || !_._windowed || !_._cache || _._cache.release(w.detail && w.detail.offset);
    }, E.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !_._windowed || !_._cache || _._cache.revalidate();
    }, E.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !_._windowed || !_._cache || _._requestData();
    }, E.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(w) {
      !w.detail || w.detail.field == null || (w.preventDefault(), _.currentSort = w.detail.direction === "none" ? null : { field: w.detail.field, direction: w.detail.direction }, _._requestData());
    }, E.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(w) {
      if (w.target.closest("[data-ashlar-item-select]") || w.target.closest("[data-ashlar-item-action]") || w.target.closest("a") || w.target.closest("button") || w.ctrlKey || w.metaKey || w.button === 1) return;
      const b = w.target.closest("[data-ashlar-item]");
      if (!b) return;
      const T = b.getAttribute("data-ashlar-item-id"), L = b._ashlarRecord || {};
      q(E, "ashlar-list:item-click", {
        list: _.name,
        id: T,
        record: L
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(w) {
      const b = w.target.closest("[data-ashlar-item-action]");
      if (!b) return;
      const T = b.closest("[data-ashlar-item]");
      if (!T) return;
      const L = b.getAttribute("data-ashlar-item-action"), k = T.getAttribute("data-ashlar-item-id"), x = T._ashlarRecord || {};
      q(E, "ashlar-list:item-action", {
        list: _.name,
        id: k,
        action: L,
        record: x
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), y && p(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(E, "ashlar-list:request-data", {
      queryGen: _._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, p(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      p(_.tbody).length > 0 && (_._emptyObserver.disconnect(), _._emptyObserver = null, _._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(w) {
      if (w.preventDefault(), !w.detail) return;
      const b = w.detail.key, T = w.detail.values || [];
      if (b) {
        if (T.length === 0)
          delete _._filters[b];
        else {
          const L = [];
          for (let k = 0; k < T.length; k++)
            L.push(T[k].toLowerCase());
          _._filters[b] = L;
        }
        _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(E, "ashlar-list:filter", {
          term: _._searchTerm,
          matched: _._filteredData.length,
          total: _._data.length
        });
      }
    }, E.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(w) {
      if (!w.detail || w.detail.field == null) return;
      w.preventDefault();
      const b = w.detail.direction === "none" ? null : w.detail.direction;
      _._sortField = b === null ? null : w.detail.field, _._sortDir = b, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), q(E, "ashlar-list:sorted", {
        field: _._sortField,
        direction: w.detail && w.detail.direction,
        matched: _._filteredData.length,
        total: _._data.length
      });
    }, E.addEventListener("ashlar-sort:change", this._onSort));
  }, R.prototype._syncSource = function() {
    const y = this.dom.getAttribute("data-ashlar-list-source");
    y !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(_) {
      return _.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = y, this.isDataDriven = y !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, R.prototype._parseChildren = function() {
    const y = p(this.tbody);
    this._data = [], y.length > 0 && (this._itemHeight = v(y[0]) || 50);
    for (let _ = 0; _ < y.length; _++) {
      const E = y[_], w = E.getAttribute("data-ashlar-item-id") || E.getAttribute("id"), b = E.textContent.trim().toLowerCase();
      let T = null;
      if (this.isDataDriven) {
        T = {}, w != null && (T.id = w);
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
        id: w,
        searchText: b,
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
  }, R.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const y = this._searchTerm, _ = y ? y.split(/\s+/).filter(Boolean) : [], E = this._filters || {}, w = Object.keys(E).length > 0;
      if (_.length === 0 && !w ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(b) {
        if (_.length > 0 && !_.every(function(L) {
          return b.searchText && b.searchText.indexOf(L) !== -1;
        }))
          return !1;
        if (w)
          for (const T in E) {
            const L = E[T];
            if (L && L.length > 0) {
              const k = b.fields && b.fields[T] !== void 0 ? b.fields[T] : b[T] !== void 0 ? b[T] : null, x = k != null ? String(k).toLowerCase() : "";
              if (L.indexOf(x) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const b = this._sortField, T = this._sortDir === "desc" ? -1 : 1, L = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(D) {
          return D.fields && D.fields[b] !== void 0 ? D.fields[b] : D[b];
        }), x = Fe(k);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[b] !== void 0 ? D.fields[b] : D[b], P = O.fields && O.fields[b] !== void 0 ? O.fields[b] : O[b];
          return Pe(F, P, x, L) * T;
        });
      }
    }
  }, R.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const y = this._lastTotal, _ = this.visibleCount;
        if (y === 0 || this._filteredData.length === 0 || _ === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Ce ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const y = this._filteredData.length;
        y === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : y > Ce ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, R.prototype._renderAll = function() {
    const y = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const _ = this._itemsFor(this._filteredData);
      Le(this.tbody, function() {
        y._mount(_, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const _ = this._filteredData, E = [];
      for (let w = 0; w < _.length; w++) {
        const b = _[w].el || this._parseHtmlItem(_[w].html);
        b && (_[w].el = b, b._ashlarRecord = _[w], E.push(b));
      }
      Le(this.tbody, function() {
        y._mount(E, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, R.prototype._spacer = function(y, _) {
    if (_ <= 0) return null;
    let E = this[y];
    return E || (E = this[y] = document.createElement(this.isUl ? "li" : "div"), E.className = "ashlar-list__spacer", E.setAttribute("aria-hidden", "true")), E.style.height = _ + "px", E;
  }, R.prototype._mount = function(y, _, E) {
    const w = m(this.tbody), b = this._spacer("_spacerTop", _), T = this._spacer("_spacerBottom", E);
    b && w.push(b);
    for (let L = 0; L < y.length; L++) w.push(y[L]);
    T && w.push(T), yt(this.tbody, w);
  }, R.prototype._readGridLayout = function() {
    const y = getComputedStyle(this.tbody), _ = y.gridTemplateColumns;
    let E = 1;
    if (_ && _ !== "none") {
      const b = _.trim().split(/\s+/).filter(Boolean);
      b.length > 0 && (E = b.length);
    }
    const w = parseFloat(y.rowGap);
    return { columns: E, rowGap: isNaN(w) ? 0 : w };
  }, R.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let y = this.tbody.querySelector("[data-ashlar-item]");
      if (y) {
        this._itemHeight = v(y) || 50;
        return;
      }
      const _ = this._windowed ? this._cache.peek() : this._data[0];
      _ ? y = this._buildItem(_) : this._windowed && (y = this._buildPlaceholderItem()), y && (this._mount([y], 0, 0), this._itemHeight = v(y) || 50, this._mount([], 0, 0));
    } else {
      const y = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      y && (this._itemHeight = v(y) || 50);
    }
  }, R.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const y = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = jr({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        y._windowed ? y._renderWindowed() : y._renderVirtual();
      },
      onResize: function() {
        y._itemHeight = 0, y._measureItemHeight(), y._vStart = -1, y._vEnd = -1;
      }
    });
  }, R.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, R.prototype._nextWindow = function(y) {
    const _ = this._scroll.metrics(), E = this._readGridLayout(), w = rn(_.offset, _.height, this._itemHeight + E.rowGap, y, zr, E.columns);
    return w.start === this._vStart && w.end === this._vEnd ? null : (this._vStart = w.start, this._vEnd = w.end, w);
  }, R.prototype._renderVirtual = function() {
    const y = this._filteredData;
    if (!this._itemHeight || !y.length) return;
    const _ = this._nextWindow(y.length);
    if (_)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(y.slice(_.start, _.end)), _.topPadding, _.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const E = [];
        for (let w = _.start; w < _.end; w++) {
          const b = y[w].el || this._parseHtmlItem(y[w].html);
          b && (y[w].el = b, b._ashlarRecord = y[w], E.push(b));
        }
        this._mount(E, _.topPadding, _.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, R.prototype._buildPlaceholderItem = function() {
    const y = document.createElement(this.isUl ? "li" : "div");
    return y.className = "ashlar-list__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._itemHeight + "px", y;
  }, R.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const y = this._nextWindow(this._cache.logicalTotal);
    if (!y) return;
    const _ = [];
    for (let E = y.start; E < y.end; E++) _.push(this._cache.has(E) ? this._cache.get(E) : null);
    this._mount(this._itemsFor(_), y.topPadding, y.bottomPadding), this._cache.ensure(y.start, y.end);
  }, R.prototype._showEmptyState = function() {
    let y = null;
    if (this.isDataDriven) {
      const _ = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount === 0 && _ > 0, b = w ? this.name + "-empty-filtered" : this.name + "-empty";
      if (y = rt(this.dom, b, "ashlar-list"), !y) {
        const T = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (T) {
          const L = w ? "search" : "initial", k = T.content.querySelector(`[data-ashlar-empty-when="${L}"]`) || T.content.firstElementChild;
          k && (y = document.importNode(k, !0));
        }
      }
    } else {
      const _ = this.dom.querySelector(`template[${n}]`);
      if (_) {
        const E = _.content.firstElementChild;
        E && (y = document.importNode(E, !0));
      }
    }
    if (y)
      if (y.tagName === "LI" || y.tagName === "TR")
        this._mount([y], 0, 0);
      else {
        const _ = document.createElement(this.isUl ? "li" : "div");
        _.appendChild(y), this._mount([_], 0, 0);
      }
    else
      this._mount([], 0, 0);
    q(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, R.prototype._hasRowTemplate = function() {
    const y = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(y + ", template[data-ashlar-item]") || document.querySelector(y));
  }, R.prototype._parseHtmlItem = function(y) {
    if (!y) return null;
    const _ = document.createElement(this.isUl ? "ul" : "div");
    return _.innerHTML = y, _.firstElementChild;
  }, R.prototype._itemsFor = function(y) {
    const _ = this._hasRowTemplate(), E = Vt(), w = Vt(), b = /* @__PURE__ */ new Map(), T = Vt();
    for (let x = this.tbody.firstElementChild; x; x = x.nextElementSibling)
      x._ashlarTokens ? E.add(A(x._ashlarSeen), x) : x._ashlarHtml !== void 0 ? x._ashlarHtmlKey !== null ? w.add(x._ashlarHtmlKey, x) : x._ashlarRecord && b.set(x._ashlarRecord, x) : x._ashlarGenerated && T.add(A(x._ashlarSeen), x);
    const L = [], k = [];
    for (let x = 0; x < y.length; x++) {
      const D = y[x];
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
        const O = Ee(D, "data-ashlar-item-id");
        L.push(O);
        let F = null;
        if (O !== null) {
          const P = w.take(O);
          P && P._ashlarHtml === D.html && (F = P);
        } else {
          const P = b.get(D);
          P && P._ashlarHtml === D.html && (b.delete(D), F = P);
        }
        F || (F = this._parseHtmlItem(D.html), F && (F._ashlarHtml = D.html, F._ashlarHtmlKey = O)), F && (this._markHtmlItem(F, D), k.push(F));
      } else {
        const O = A(D);
        L.push(O);
        const F = T.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && k.push(P);
      }
    }
    return Ae("ashlar-list", this.name, L, this.tbody), k;
  }, R.prototype._reuseItem = function(y, _) {
    const E = S(y._ashlarSeen, _);
    return E === !1 ? null : (E !== null && (Ze(y._ashlarTokens, _), it(y, E)), this._markItem(y, _), y);
  }, R.prototype._reuseGeneratedItem = function(y, _) {
    if (!C(y._ashlarSeen, _)) return null;
    const E = S(y._ashlarSeen, _);
    return E === !1 ? null : (E !== null && it(y, E), this._markItem(y, _), y);
  }, R.prototype._buildTemplateItem = function(y) {
    let _ = rt(this.dom, this.name + "-row", "ashlar-list");
    if (!_) {
      const w = this.dom.querySelector("template[data-ashlar-item]");
      w && (_ = document.importNode(w.content, !0));
    }
    const E = _ ? _.querySelector("[data-ashlar-item]") || _.firstElementChild : null;
    return E ? (E._ashlarTokens = Cr(E), Ze(E._ashlarTokens, y), it(E, y), this._markItem(E, y), E) : null;
  }, R.prototype._buildGeneratedItem = function(y) {
    const _ = document.createElement(this.isUl ? "li" : "div");
    if (_.setAttribute("data-ashlar-item", ""), _._ashlarGenerated = !0, y && typeof y == "object") {
      for (const E in y)
        if (E !== "html" && y[E] != null) {
          const w = document.createElement("span");
          w.setAttribute("data-ashlar-field", E), w.textContent = String(y[E]), _.appendChild(w);
        }
    }
    return this._markItem(_, y), _;
  }, R.prototype._buildItem = function(y) {
    if (this._hasRowTemplate()) {
      const _ = this._buildTemplateItem(y);
      if (_) return _;
    }
    if (y && y.html) {
      const _ = this._parseHtmlItem(y.html);
      return _ && (_._ashlarHtml = y.html, _._ashlarHtmlKey = Ee(y, "data-ashlar-item-id"), this._markHtmlItem(_, y)), _;
    }
    return this._buildGeneratedItem(y);
  }, R.prototype._markItem = function(y, _) {
    y._ashlarRecord = _, (y._ashlarTokens || y._ashlarGenerated) && (y._ashlarSeen = Object.assign({}, _));
    const E = A(_);
    if (E === null ? y.removeAttribute("data-ashlar-item-id") : y.getAttribute("data-ashlar-item-id") !== E && y.setAttribute("data-ashlar-item-id", E), this._selectable) {
      const w = E !== null && this.selectedIds.has(E);
      y.classList.toggle("ashlar-item-selected", w);
      const b = y.querySelector("[data-ashlar-item-select]");
      b && b.checked !== w && (b.checked = w);
    }
  }, R.prototype._markHtmlItem = function(y, _) {
    if (y._ashlarRecord = _, _.id != null) {
      const E = String(_.id);
      y.getAttribute("data-ashlar-item-id") !== E && y.setAttribute("data-ashlar-item-id", E);
    }
    if (this._selectable) {
      const E = y.getAttribute("data-ashlar-item-id"), w = E !== null && this.selectedIds.has(E);
      y.classList.toggle("ashlar-item-selected", w);
      const b = y.querySelector("[data-ashlar-item-select]");
      b && b.checked !== w && (b.checked = w);
    }
  }, R.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let _ = 0; _ < y.length; _++) {
      const E = y[_].getAttribute("data-ashlar-item-id"), w = E != null && this.selectedIds.has(String(E));
      y[_].classList.toggle("ashlar-item-selected", w);
      const b = y[_].querySelector("[data-ashlar-item-select]");
      b && (b.checked = w);
    }
    this._updateSelectAll();
  }, R.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const y = this;
    this._onSelectionChange = function(_) {
      const E = _.target.closest("[data-ashlar-item-select]");
      if (!E) return;
      const w = E.closest("[data-ashlar-item]");
      if (!w) return;
      const b = w.getAttribute("data-ashlar-item-id");
      if (b == null) {
        E.checked = !1;
        return;
      }
      E.checked ? (y.selectedIds.add(String(b)), w.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(b)), w.classList.remove("ashlar-item-selected")), y._updateSelectAll(), y._updateFooter(), q(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const _ = y._selectAllCheckbox.checked, E = y.tbody.querySelectorAll("[data-ashlar-item]");
      for (let w = 0; w < E.length; w++) {
        const b = E[w], T = b.getAttribute("data-ashlar-item-id"), L = b.querySelector("[data-ashlar-item-select]");
        T != null && (_ ? (y.selectedIds.add(String(T)), b.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(T)), b.classList.remove("ashlar-item-selected")), L && (L.checked = _));
      }
      q(y.dom, "ashlar-list:select-all", { list: y.name, selected: _ }), q(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      }), y._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ot(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, R.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Wt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const y = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let _ = 0; _ < y.length; _++) {
          y[_].classList.remove("ashlar-item-selected");
          const E = y[_].querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      for (let y = 0; y < this._data.length; y++) {
        const _ = this._data[y] && this._data[y].el;
        if (_) {
          _.classList.remove("ashlar-item-selected");
          const E = _.querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, R.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    let _ = !0, E = !1;
    for (let w = 0; w < y.length; w++) {
      const b = y[w].getAttribute("data-ashlar-item-id");
      if (b != null && (E = !0, !this.selectedIds.has(b))) {
        _ = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = E && _;
  }, R.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    br(this, "ashlar-list:request-data", "list");
  }, R.prototype._enterWindowedMode = function() {
    const y = this, _ = this.dom;
    this._onCacheChange = function() {
      y._cache !== E || _.getAttribute("data-ashlar-list-source") !== y._boundSource || (y.totalCount = y._cache.grandTotal, y.visibleCount = y._cache.logicalTotal, y._lastTotal = y._cache.grandTotal, y.isLoaded = !0, y._initialLoaded = !0, y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), q(_, "ashlar-list:rendered", {
        list: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      }));
    }, this._renderBatch = Mt(this._onCacheChange);
    const E = this._cache = Hr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(w, b, T) {
        _.getAttribute("data-ashlar-list-source") === y._boundSource && q(_, "ashlar-list:request-data", {
          list: y.name,
          sort: w.sort,
          filters: w.filters,
          search: w.search,
          offset: b,
          limit: T,
          queryGen: y._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && ot(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, R.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const y = this._declaredTotal, _ = y > 0 ? y : this._data.length;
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
  }, R.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Wt(this._authoredVisibility, this._selectAllCheckbox);
  }, R.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, R.prototype._updateFooter = function() {
    let y = 0, _ = 0;
    this.isDataDriven ? (y = this._lastTotal != null ? this._lastTotal : this._data.length, _ = this.visibleCount) : (y = this._data.length, _ = this._filteredData.length);
    const E = _ < y;
    if (this._totalSpan && (this._totalSpan.textContent = h(y, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? h(_, this.dom) : ""), this._filteredWrap && ot(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const w = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = w > 0 ? h(w, this.dom) : "", this._selectedWrap && ot(this._authoredVisibility, this._selectedWrap, w === 0);
    }
  }, R.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, R.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const y = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), y && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const _ of Array.from(this._authoredVisibility.keys())) Wt(this._authoredVisibility, _);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, R, "ashlar-list", {
    attributes: g
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(g) {
    const u = g[e];
    u && f.call(u);
  }
  const a = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, c = "http://www.w3.org/2000/svg", d = 36, i = 16, o = 2 * Math.PI * i;
  function s(g) {
    return this.dom = g, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, l.call(this), f.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(g, u) {
    const h = document.createElementNS(c, g);
    for (const [v, m] of Object.entries(u))
      h.setAttribute(v, m);
    return h;
  }
  function l() {
    this.svg = r("svg", {
      viewBox: "0 0 " + d + " " + d,
      width: d,
      height: d
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: d / 2,
      cy: d / 2,
      r: i,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: d / 2,
      cy: d / 2,
      r: i,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": o,
      "stroke-dashoffset": o,
      transform: "rotate(-90 " + d / 2 + " " + d / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function f() {
    const g = this.dom.getAttribute("data-ashlar-circular-progress"), u = this.dom.getAttribute("data-ashlar-circular-progress-max"), h = Yr(g, u || 100), v = o - h.percentage / 100 * o;
    this.progressCircle.setAttribute("stroke-dashoffset", v);
    const m = this.dom.getAttribute("data-ashlar-circular-progress-label"), p = m !== null ? m : Math.round(h.percentage) + "%";
    this.labelEl.textContent = p, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(h.min)), this.dom.setAttribute("aria-valuemax", String(h.max)), this.dom.setAttribute("aria-valuenow", String(h.clampedValue)), this.dom.setAttribute("aria-valuetext", p), q(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: h.value,
      max: h.max,
      percentage: h.percentage
    });
  }
  z(t, e, s, "ashlar-circular-progress", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-sortable": { effect: d, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function c(i) {
    this.dom = i, this.isEnabled = i.getAttribute(t) !== "disabled", this._dragging = null, i.setAttribute("aria-roledescription", "sortable list");
    const o = this;
    return this._onPointerDown = function(s) {
      o.isEnabled && o._handlePointerDown(s);
    }, i.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(s) {
      const r = s.target.closest("[" + n + "]");
      !r || !i.contains(r) || (s.preventDefault(), s.stopPropagation());
    }, i.addEventListener("click", this._onHandleClick, !0), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, c.prototype._handlePointerDown = function(i) {
    let o = i.target.closest("[" + n + "]"), s;
    if (o) {
      for (s = o; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (s = i.target; s && s.parentElement !== this.dom; )
        s = s.parentElement;
      if (!s || s.parentElement !== this.dom) return;
      o = s;
    }
    const l = Array.from(this.dom.children).indexOf(s);
    if (G(this.dom, "ashlar-sortable:before-drag", {
      item: s,
      index: l
    }).defaultPrevented) return;
    i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation(), o.setPointerCapture(i.pointerId), this._dragging = s, s.classList.add("ashlar-sortable--dragging"), s.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), q(this.dom, "ashlar-sortable:drag-start", {
      item: s,
      index: l
    });
    const g = this;
    let u = null, h = null;
    const v = function(p) {
      h = p, !u && (u = requestAnimationFrame(function() {
        u = null, h && g._handlePointerMove(h);
      }));
    }, m = function(p) {
      u && (cancelAnimationFrame(u), u = null), g._handlePointerEnd(p), o.removeEventListener("pointermove", v), o.removeEventListener("pointerup", m), o.removeEventListener("pointercancel", m);
    };
    o.addEventListener("pointermove", v), o.addEventListener("pointerup", m), o.addEventListener("pointercancel", m);
  }, c.prototype._handlePointerMove = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const o = Array.from(this.dom.children), s = this._dragging;
    let r = null, l = null;
    for (let f = 0; f < o.length; f++) {
      const g = o[f];
      if (g === s) continue;
      const u = g.getBoundingClientRect(), h = u.top + u.height / 2;
      if (i.clientY >= u.top && i.clientY < h) {
        r = g, l = "before";
        break;
      } else if (i.clientY >= h && i.clientY <= u.bottom) {
        r = g, l = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === l)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = l;
      for (let f = 0; f < o.length; f++) {
        const g = o[f];
        g !== r && (g.classList.contains("ashlar-sortable--drop-before") && g.classList.remove("ashlar-sortable--drop-before"), g.classList.contains("ashlar-sortable--drop-after") && g.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const f = l === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", g = l === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(g) && r.classList.remove(g), r.classList.contains(f) || r.classList.add(f);
      }
    }
  }, c.prototype._handlePointerEnd = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const o = this._dragging, s = Array.from(this.dom.children), r = s.indexOf(o);
    let l = null, f = null;
    for (const g of s) {
      if (g.classList.contains("ashlar-sortable--drop-before")) {
        l = g, f = "before";
        break;
      }
      if (g.classList.contains("ashlar-sortable--drop-after")) {
        l = g, f = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const g of s)
      g.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (o.classList.remove("ashlar-sortable--dragging"), o.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), l && l !== o) {
      f === "before" ? this.dom.insertBefore(o, l) : this.dom.insertBefore(o, l.nextElementSibling);
      const u = Array.from(this.dom.children).indexOf(o);
      q(this.dom, "ashlar-sortable:reordered", {
        item: o,
        oldIndex: r,
        newIndex: u
      });
    }
    this._dragging = null;
  };
  function d(i) {
    const o = i[e];
    if (!o) return;
    const s = i.getAttribute(t) !== "disabled";
    s !== o.isEnabled && (o.isEnabled = s, q(i, s ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: i }));
  }
  z(t, e, c, "ashlar-sortable", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: o, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function d(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return j("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const l of [this.available, this.selected])
      for (const f of l.children)
        this._initial.push(f);
    return this.sync(), this._form = r.closest("form"), this._form && (this._onFormReset = this._onFormReset.bind(this), this._form.addEventListener("reset", this._onFormReset)), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._onChange && this.dom.removeEventListener("change", this._onChange), this._form && this._form.removeEventListener("reset", this._onFormReset), delete this.dom[e]);
  }, d.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, d.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, d.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let f = 0; f < r.length; f++)
      this._initial.includes(r[f]) || this._initial.push(r[f]);
    let l = 0;
    for (let f = 0; f < this._initial.length; f++) {
      const g = this._initial[f];
      if (!g.isConnected) continue;
      const u = g.querySelector('input[type="checkbox"]');
      if (!u) continue;
      let h;
      u.checked ? this.max === null || l < this.max ? (h = this.selected, l++) : (u.checked = !1, h = this.available) : h = this.available, h.appendChild(g);
    }
  }, d.prototype._onFormReset = function(r) {
    const l = this;
    setTimeout(function() {
      l._destroyed || r.defaultPrevented || l.sync();
    }, 0);
  }, d.prototype._onChange = function(r) {
    const l = r.target.closest('input[type="checkbox"]');
    if (!l) return;
    const f = l.closest("li");
    if (!f) return;
    const g = f.parentElement;
    if (g !== this.available && g !== this.selected) return;
    if (!this.isEnabled) {
      l.checked = !l.checked;
      return;
    }
    const u = l.checked ? this.selected : this.available;
    if (g === u) return;
    if (u === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      l.checked = !l.checked, q(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: f,
        checkbox: l,
        count: this.selected.children.length
      });
      return;
    }
    const h = { item: f, from: g, to: u, checkbox: l };
    if (G(this.dom, "ashlar-picklist:before-move", h).defaultPrevented) {
      l.checked = !l.checked;
      return;
    }
    const v = document.activeElement === l;
    u.appendChild(f), v && l.focus(), q(this.dom, "ashlar-picklist:move", h);
  };
  function i(r) {
    const l = r.getAttribute(a);
    if (l === null || l === "") return null;
    const f = parseInt(l, 10);
    return isNaN(f) || f < 0 ? null : f;
  }
  function o(r) {
    const l = r[e];
    if (!l) return;
    const f = r.getAttribute(t) !== "disabled";
    f !== l.isEnabled && (l.isEnabled = f, q(r, f ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function s(r) {
    const l = r[e];
    l && (l.max = i(r));
  }
  z(t, e, d, "ashlar-picklist", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(f, g, u) {
    return f.getAttribute(g) || u;
  }
  function i(f, g, u) {
    const h = parseFloat(f.getAttribute(g));
    return isNaN(h) || h <= 0 ? u : h;
  }
  function o(f) {
    const g = document.createElement("span");
    return g.setAttribute(a, ""), g.setAttribute("role", "alert"), g.textContent = f, g;
  }
  const s = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: d, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (f, g) => f.getAttribute(g) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = Y(s);
  function l(f) {
    this.dom = f, X(this, f, r), this.revertTimer = null, this._submitted = !1, this.idleEl = f.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = f.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : f.textContent.trim();
    const g = this;
    return this._onClick = function(u) {
      if (!Ot(u))
        if (!g.confirming)
          u.preventDefault(), u.stopImmediatePropagation(), g._enterConfirm();
        else {
          if (g._submitted) return;
          g._submitted = !0, g._reset();
        }
    }, f.addEventListener("click", this._onClick), this;
  }
  l.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const f = this.activeEl ? this.activeEl.textContent.trim() : "";
      f && (this.dom.setAttribute("aria-label", f), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const f = this.dom.querySelector("svg.ashlar-icon use");
      f && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = f.getAttribute("href"), f.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(o(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, l.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const f = this, g = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      f._reset();
    }, g);
  }, l.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const f = this.dom.querySelector("svg.ashlar-icon use");
      f && this.originalIconHref && f.setAttribute("href", this.originalIconHref);
      const g = this.dom.querySelector("[" + a + "]");
      g && g.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, z(t, e, l, "ashlar-confirm", {
    attributes: s
  });
})();
function cr(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function ge(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function is(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
}
function dr(t, e) {
  return t < e;
}
function ur(t, e) {
  return t > e;
}
function ss(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const c = /\[(\d+)\]/g;
    for (let d = 0; d < t.length; d++) {
      const i = t[d];
      if (typeof i != "string") continue;
      c.lastIndex = 0;
      let o;
      for (; (o = c.exec(i)) !== null; ) {
        const s = parseInt(o[1], 10);
        s > n && (n = s);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
}
function os(t) {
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
function ls(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let a = e.length - 1; a >= 0; a--) {
    const c = e[a].slice(1, -1);
    if (c !== "" && !/^\d+$/.test(c))
      return c;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function cs(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", c = t.indexOf(a);
  return c === -1 ? t : t.slice(0, c) + "[" + n + "]" + t.slice(c + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", c = "data-ashlar-repeater-add", d = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: f, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: f, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, s = Y(o), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function l(g) {
    this.dom = g, X(this, g, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const u = this;
    return this._onClick = function(h) {
      if (Ot(h)) return;
      const v = h.target.closest("[" + c + "]");
      if (v && u._ownsElement(v)) {
        if (v.disabled) return;
        h.preventDefault(), u.add(null, { focus: !0 });
        return;
      }
      const m = h.target.closest("[" + i + "]");
      if (m && u._ownsElement(m)) {
        if (m.disabled) return;
        h.preventDefault();
        const p = u._resolveItemFromDescendant(m);
        p && u.remove(p, { focusNeighbor: !0 });
      }
    }, g.addEventListener("click", this._onClick), this._onRequestAdd = function(h) {
      if (h.target !== u.dom) return;
      const v = h.detail || {};
      u.add(v.values !== void 0 ? v.values : null, {
        focus: !!v.focus
      });
    }, this._onRequestRemove = function(h) {
      if (h.target !== u.dom || !h.detail) return;
      const v = h.detail.item !== void 0 ? h.detail.item : h.detail.index;
      v != null && u.remove(v, { focusNeighbor: !!h.detail.focusNeighbor });
    }, g.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), g.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(h) {
      h.target === u.listEl && (u.reindex && u._reindexItems(), u._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(h) {
      if (h.target === u.dom) {
        u._handleFill(h.detail);
        return;
      }
      u._form && h.target === u._form && !u.dom.hasAttribute("data-ashlar-fillable") && u._handleFill(h.detail);
    }, g.addEventListener("ashlar-fill", this._onFill), this._form = g.closest("form"), this._form && this._form !== g && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(l.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(l.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), l.prototype._ownsElement = function(g) {
    return !!g && g.closest("[" + t + "]") === this.dom;
  }, l.prototype._getBounds = function() {
    return is(this._minRaw, this._maxRaw);
  }, l.prototype._resolveList = function() {
    const g = this.dom.querySelectorAll("[" + n + "]");
    for (let u = 0; u < g.length; u++)
      if (this._ownsElement(g[u])) return g[u];
    return this.dom;
  }, l.prototype._getItems = function() {
    const g = this.listEl.children, u = [], h = this.listEl === this.dom;
    for (let v = 0; v < g.length; v++) {
      const m = g[v];
      m.tagName !== "TEMPLATE" && (h && !m.hasAttribute(a) || u.push(m));
    }
    return u;
  }, l.prototype._resolveItemFromDescendant = function(g) {
    let u = g;
    for (; u && u.parentElement !== this.listEl; )
      u = u.parentElement;
    return !u || u.parentElement !== this.listEl || u.tagName === "TEMPLATE" || this.listEl === this.dom && !u.hasAttribute(a) ? null : u;
  }, l.prototype._detectInitialNextIndex = function() {
    const g = this._getItems(), u = [];
    for (let h = 0; h < g.length; h++) {
      const v = g[h];
      v.hasAttribute(a) || v.setAttribute(a, "");
      const m = v.querySelectorAll("[name]");
      for (let p = 0; p < m.length; p++) {
        const A = m[p].getAttribute("name");
        A && u.push(A);
      }
      this._itemIndices.set(v, h);
    }
    return ss(u, g.length);
  }, l.prototype._cloneRow = function() {
    const g = this.templateName;
    if (g) {
      const h = this.dom.querySelectorAll('template[data-ashlar-template="' + g + '"]');
      for (let v = 0; v < h.length; v++)
        if (this._ownsElement(h[v]))
          return h[v].content.cloneNode(!0);
      return rt(this.dom, g, "ashlar-repeater");
    }
    const u = this.dom.querySelectorAll("template");
    for (let h = 0; h < u.length; h++)
      if (this._ownsElement(u[h]))
        return u[h].content.cloneNode(!0);
    return Ie() && j("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, l.prototype._applyTokens = function(g, u) {
    const h = Array.from(g.querySelectorAll("*"));
    h.unshift(g);
    for (let v = 0; v < h.length; v++) {
      const m = h[v], p = m.attributes;
      let A = null;
      for (let S = 0; S < p.length; S++) {
        const C = p[S];
        cr(C.value) && (A || (A = /* @__PURE__ */ new Map()), A.set(C.name, C.value), m.setAttribute(C.name, ge(C.value, u)));
      }
      A && this._attrTemplates.set(m, A), m.id && (!A || !A.has("id")) && document.getElementById(m.id) && m.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const v = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      for (; v.nextNode(); ) {
        const m = v.currentNode;
        cr(m.textContent) && (this._textTemplates.set(m, m.textContent), m.textContent = ge(m.textContent, u));
      }
    }
    this._itemIndices.set(g, u);
  }, l.prototype._populateRow = function(g, u) {
    if (u == null) return;
    const h = g.querySelectorAll("input, textarea, select");
    if (typeof u != "object") {
      for (let v = 0; v < h.length; v++) {
        const m = h[v];
        if (!(m.type === "hidden" || m.type === "button" || m.type === "submit" || m.type === "file")) {
          m.type === "checkbox" ? m.checked = ve(u) : m.value = String(u);
          break;
        }
      }
      return;
    }
    for (let v = 0; v < h.length; v++) {
      const m = h[v];
      if (m.type === "button" || m.type === "submit" || m.type === "file") continue;
      const p = m.getAttribute("data-ashlar-fill-as");
      let A = null;
      if (p && p in u)
        A = p;
      else if (m.name && m.name in u)
        A = m.name;
      else if (m.name) {
        const C = ls(m.name);
        C && C in u && (A = C);
      }
      if (A === null) continue;
      const S = u[A];
      if (m.type === "checkbox")
        Array.isArray(S) ? m.checked = S.indexOf(m.value) !== -1 : m.checked = ve(S);
      else if (m.type === "radio")
        m.checked = m.value === String(S);
      else if (m.type === "select-multiple" && Array.isArray(S))
        for (let C = 0; C < m.options.length; C++)
          m.options[C].selected = S.indexOf(m.options[C].value) !== -1;
      else
        m.value = S == null ? "" : String(S), m.tagName === "SELECT" && S != null && m.setAttribute("data-ashlar-value", String(S));
    }
    it(g, u);
  }, l.prototype._reindexItems = function() {
    const g = this._getItems();
    for (let u = 0; u < g.length; u++) {
      const h = g[u], v = this._itemIndices.has(h) ? this._itemIndices.get(h) : u, m = Array.from(h.querySelectorAll("*"));
      m.unshift(h);
      for (let p = 0; p < m.length; p++) {
        const A = m[p], S = this._attrTemplates.get(A);
        if (S)
          S.forEach(function(C, R) {
            A.setAttribute(R, ge(C, u));
          });
        else if (v !== u) {
          const C = A.getAttribute("name");
          C && C.indexOf("[" + v + "]") !== -1 && A.setAttribute("name", cs(C, v, u));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const p = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (; p.nextNode(); ) {
          const A = p.currentNode, S = this._textTemplates.get(A);
          S !== void 0 && (A.textContent = ge(S, u));
        }
      }
      this._itemIndices.set(h, u);
    }
    this._nextIndex = g.length, q(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: g.length
    });
  }, l.prototype._getAddTriggers = function() {
    const g = [], u = this.dom.querySelectorAll("[" + c + "]");
    for (let h = 0; h < u.length; h++)
      this._ownsElement(u[h]) && g.push(u[h]);
    if (this.dom.id) {
      const h = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, v = document.querySelectorAll("[" + d + '="' + h + '"]');
      for (let m = 0; m < v.length; m++)
        g.push(v[m]);
    }
    return g;
  }, l.prototype._snapshotTrigger = function(g) {
    this._triggerSnapshots.has(g) || this._triggerSnapshots.set(g, {
      disabled: g.disabled,
      ariaDisabled: g.getAttribute("aria-disabled")
    });
  }, l.prototype._restoreTrigger = function(g) {
    const u = this._triggerSnapshots.get(g);
    u && (g.disabled = u.disabled, u.ariaDisabled !== null ? g.setAttribute("aria-disabled", u.ariaDisabled) : g.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(g));
  }, l.prototype._syncControls = function() {
    const g = this._getBounds(), u = this._getItems(), h = u.length, v = dr(h, g.max), m = ur(h, g.min), p = this._getAddTriggers();
    for (let A = 0; A < p.length; A++) {
      const S = p[A];
      this._snapshotTrigger(S), S.disabled = !v, v ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let A = 0; A < u.length; A++) {
      const S = u[A].querySelectorAll("[" + i + "]");
      for (let C = 0; C < S.length; C++) {
        const R = S[C];
        this._ownsElement(R) && (this._snapshotTrigger(R), R.disabled = !m, m ? R.removeAttribute("aria-disabled") : R.setAttribute("aria-disabled", "true"));
      }
    }
  }, l.prototype._ensureMin = function() {
    const g = this._getBounds();
    let u = g.min;
    for (; this._getItems().length < g.min && u-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, l.prototype._handleFill = function(g) {
    if (g == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const u = this.templateName;
    if (!u || !(u in g)) return;
    const h = os(g[u]);
    if (h === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const v = this._getBounds(), m = Math.min(h.length, v.max);
    for (let p = 0; p < m; p++)
      this.add(h[p], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, l.prototype._focusFirstControl = function(g) {
    if (!g) return;
    const u = g.querySelector(r);
    u && typeof u.focus == "function" && u.focus();
  }, l.prototype._focusAfterRemove = function(g) {
    const u = this._getItems();
    if (u.length > 0) {
      const v = u[Math.min(g, u.length - 1)], m = v.querySelector(r) || v.querySelector("[" + i + "]:not(:disabled)");
      if (m && typeof m.focus == "function") {
        m.focus();
        return;
      }
    }
    const h = this._getAddTriggers();
    for (let v = 0; v < h.length; v++)
      if (!h[v].disabled && typeof h[v].focus == "function") {
        h[v].focus();
        return;
      }
  }, l.prototype.add = function(g, u) {
    if (this._destroyed) return null;
    const h = u || {}, v = this._getBounds(), m = this._getItems().length;
    if (!dr(m, v.max))
      return q(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: v.max,
        count: m
      }), null;
    const p = this.reindex ? m : this._nextIndex;
    if (!h._silent && G(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: p,
      count: m
    }).defaultPrevented)
      return null;
    const A = this._cloneRow();
    if (!A) return null;
    const S = A.firstElementChild;
    return S ? (S.hasAttribute(a) || S.setAttribute(a, ""), this._applyTokens(S, p), this._populateRow(S, g), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, p + 1), this._syncControls(), h.focus && this._focusFirstControl(S), h._silent || q(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: S,
      index: p,
      count: this._getItems().length
    }), S) : null;
  }, l.prototype.remove = function(g, u) {
    if (this._destroyed) return !1;
    const h = u || {}, v = this._getBounds(), m = this._getItems();
    let p = null, A = -1;
    if (typeof g == "number" ? (A = g, p = m[A] || null) : (p = g, A = m.indexOf(p)), !p || A === -1) return !1;
    if (!h.force && !ur(m.length, v.min))
      return q(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: v.min,
        count: m.length
      }), !1;
    const S = this._itemIndices.has(p) ? this._itemIndices.get(p) : A;
    if (!h._silent && G(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: p,
      index: S,
      count: m.length
    }).defaultPrevented)
      return !1;
    const C = !!(document.activeElement && p.contains(document.activeElement));
    return p.parentNode && p.parentNode.removeChild(p), this.reindex && !h._skipReindex && this._reindexItems(), this._syncControls(), h.focusNeighbor && C && this._focusAfterRemove(A), h._silent || q(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: p,
      index: S,
      count: this._getItems().length
    }), !0;
  }, l.prototype.clear = function(g) {
    if (this._destroyed) return;
    const u = g || {}, h = this._getItems();
    for (let v = h.length - 1; v >= 0 && this.remove(h[v], {
      force: !!u.force,
      _silent: !!u._silent,
      _skipReindex: !0
    }); v--)
      ;
    this.reindex && !u._silent && this._reindexItems(), this._syncControls();
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const g of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(g);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function f(g) {
    const u = g[e];
    u && (u._ensureMin(), u._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(g) {
    if (Ot(g)) return;
    const u = g.target.closest("[" + d + "]");
    if (!u || u.disabled) return;
    const h = u.getAttribute(d);
    if (!h) return;
    const v = document.getElementById(h);
    v && (g.preventDefault(), q(v, "ashlar-repeater:request-add", { focus: !0 }));
  }), z(t, e, l, "ashlar-repeater", {
    attributes: o
  });
})();
function ds(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function us(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function hs(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function hr(t, e = {}) {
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
function Ye(t, e = {}, n = "") {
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
function fs(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), c = (n || "").toLowerCase().trim(), d = [];
  for (const [i, o] of Object.entries(t)) {
    const s = i.toLowerCase().trim();
    !a.has(i) && !a.has(s) && (!c || s !== c) && d.push([i, o]);
  }
  return d;
}
function ps(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let c = t;
    for (let o = 0; o < a.length; o++) {
      if (c == null || typeof c != "object") {
        c = void 0;
        break;
      }
      c = c[a[o]];
    }
    if (c && typeof c == "object" && c[e] !== void 0 && c[e] !== null)
      return String(c[e]);
    const d = `${n}[${e}]`;
    if (t[d] !== void 0 && t[d] !== null)
      return String(t[d]);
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
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: Cn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = Y(n);
  function c(d) {
    this.dom = d, X(this, d, a), this.dict = Tn(d, "data-ashlar-translations-dict"), this.locale = Z(d), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = d.querySelector("[data-ashlar-translations-active]"), this.menuEl = d.querySelector("[data-ashlar-translations-menu]") || d.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = hr(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(o) {
      if (Ot(o)) return;
      const s = o.target.closest("button[data-ashlar-translations-lang]");
      if (!s || !i.menuEl.contains(s)) return;
      o.preventDefault(), o.stopPropagation();
      const r = s.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(o) {
      if (Ot(o)) return;
      const s = o.target.closest("button");
      if (!s || !i.badgesEl.contains(s)) return;
      const r = s.closest("[data-ashlar-translations-lang]"), l = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      l && (o.preventDefault(), o.stopPropagation(), i.removeLanguage(l));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(o) {
      o.detail && o.detail.lang && i.addLanguage(o.detail.lang, o.detail.values);
    }, this._onRequestRemove = function(o) {
      o.detail && o.detail.lang && i.removeLanguage(o.detail.lang);
    }, d.addEventListener("ashlar-translations:request-add", this._onRequestAdd), d.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(o) {
      if (o.target !== i.dom || (i._clearLanguages(), !o.detail)) return;
      const s = hr(o.detail.trans);
      for (const r of Object.keys(s))
        i.addLanguage(r, s[r]);
    }, d.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  c.prototype._applyDefaultLangToWrapper = function(d) {
    if (!this.defaultLang || !d) return;
    const i = d.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const o of i)
      o.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(o);
  }, c.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const d = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of d)
      this._applyDefaultLangToWrapper(i);
  }, c.prototype._cloneForWrapper = function(d, i, o) {
    if (!d || !i || d.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const s = d.getAttribute("data-ashlar-translatable"), r = d.getAttribute("data-ashlar-translations-prefix") || "", l = d.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || d.querySelector("input, textarea, select");
    if (!l) return;
    const f = Ye(i, this.locales, this.locale), g = this.dict && this.dict.placeholder || this.placeholderLabel, u = us(g, f), h = l.cloneNode(l.tagName === "SELECT");
    h.name = ds(s, i, r), h.value = o ? ps(o, s, r) : "", h.removeAttribute("id"), "placeholder" in h && (h.placeholder = u), h.setAttribute("aria-label", u), h.setAttribute("data-ashlar-translatable-lang", i);
    const v = d.querySelectorAll("[data-ashlar-translatable-lang]"), m = v.length > 0 ? v[v.length - 1] : l;
    m.parentNode.insertBefore(h, m.nextSibling), this._clonedFields.add(h);
  }, c.prototype._syncWrapper = function(d) {
    if (d) {
      this._applyDefaultLangToWrapper(d);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(d, i, null);
    }
  }, c.prototype._onSubtreeChange = function(d) {
    if (!(!d || !d.addedNodes || !d.addedNodes.length))
      for (let i = 0; i < d.addedNodes.length; i++) {
        const o = d.addedNodes[i];
        if (o.nodeType === 1 && (o.matches && o.matches("[data-ashlar-translatable]") && this._syncWrapper(o), o.querySelectorAll)) {
          const s = o.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < s.length; r++)
            this._syncWrapper(s[r]);
        }
      }
  }, c.prototype._detectExisting = function() {
    const d = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of d) {
      const o = i.getAttribute("data-ashlar-translatable-lang");
      o && o !== this.defaultLang && this.activeLanguages.add(o);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, c.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const d = fs(this.locales, this.activeLanguages, this.defaultLang);
    for (let o = 0; o < d.length; o++) {
      const [s, r] = d[o], l = rt(this.dom, "ashlar-translations-menu-item") || we("ashlar-translations-menu-item", "ashlar-translations");
      if (!l) return;
      const f = l.querySelector("[data-ashlar-translations-lang]");
      f && (f.setAttribute("data-ashlar-translations-lang", s), f.textContent = r, this.menuEl.appendChild(l));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = d.length === 0);
  }, c.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const d = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(o) {
      const s = rt(d.dom, "ashlar-translations-badge") || we("ashlar-translations-badge", "ashlar-translations");
      if (!s) return;
      const r = s.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", o);
      const l = Ye(o, d.locales, d.locale), f = r.querySelector("span");
      f && (f.textContent = l);
      const g = r.querySelector("button");
      g && g.setAttribute("aria-label", hs(i, l)), d.badgesEl.appendChild(s);
    });
  }, c.prototype._removeLanguageFields = function(d) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + d + '"]');
    for (const o of i)
      this._clonedFields.delete(o), o.parentNode.removeChild(o);
    this.activeLanguages.delete(d);
  }, c.prototype._clearLanguages = function() {
    for (const d of Array.from(this.activeLanguages))
      this._removeLanguageFields(d);
    this._updateDropdown(), this._updateBadges();
  }, c.prototype.addLanguage = function(d, i) {
    if (!d || d === this.defaultLang || this.activeLanguages.has(d)) return;
    const o = Ye(d, this.locales, this.locale);
    if (G(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: d,
      langName: o
    }).defaultPrevented) return;
    this.activeLanguages.add(d), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const l of r)
      this._cloneForWrapper(l, d, i);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: d,
      langName: o
    });
  }, c.prototype.sync = function() {
    const d = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of d)
      this._syncWrapper(i);
  }, c.prototype.removeLanguage = function(d) {
    !d || d === this.defaultLang || !this.activeLanguages.has(d) || G(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: d
    }).defaultPrevented || (this._removeLanguageFields(d), this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: d
    }));
  }, c.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, c.prototype.hasLanguage = function(d) {
    return this.activeLanguages.has(d);
  }, c.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const d = this.dom.querySelector("[data-ashlar-translations-add]");
    d && this._triggerHiddenSnapshots.has(d) && (d.hidden = this._triggerHiddenSnapshots.get(d), this._triggerHiddenSnapshots.delete(d)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, z(t, e, c, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(d, i) {
      d[e] && d[e]._onSubtreeChange(i);
    }
  });
})();
const ms = "ashlar-autosave:", gs = 1e3;
function _s(t, e) {
  return e ? ms + (t || "") + ":" + e : null;
}
function ys(t, e = gs) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", c = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function i(s) {
    const r = s.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function o(s) {
    const l = s.getAttribute(t) || s.id, f = _s(window.location.pathname, l);
    if (!f) {
      j("ashlar-autosave: form needs an id or data-ashlar-autosave value", s);
      return;
    }
    this.dom = s, this.key = f;
    let g = null;
    function u() {
      const p = vn(s, { exclude: c });
      try {
        localStorage.setItem(f, JSON.stringify(p));
      } catch {
        return;
      }
      q(s, "ashlar-autosave:saved", { target: s, data: p });
    }
    function h() {
      let p;
      try {
        p = localStorage.getItem(f);
      } catch {
        return;
      }
      if (!p) return;
      let A;
      try {
        A = JSON.parse(p);
      } catch {
        return;
      }
      if (G(s, "ashlar-autosave:before-restore", { target: s, data: A }).defaultPrevented) return;
      const C = wn(s, A);
      for (let R = 0; R < C.length; R++)
        C[R].dispatchEvent(new Event("input", { bubbles: !0 })), C[R].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(s, "ashlar-autosave:restored", { target: s, data: A });
    }
    function v() {
      try {
        localStorage.removeItem(f);
      } catch {
        return;
      }
      q(s, "ashlar-autosave:cleared", { target: s });
    }
    this._onFocusout = function(p) {
      const A = p.target;
      i(A) && A.name && !A.matches(c) && u();
    }, this._onChange = function(p) {
      const A = p.target;
      i(A) && A.name && !A.matches(c) && u();
    }, this._onSubmit = function() {
      v();
    }, this._onReset = function() {
      v();
    }, this._onClearClick = function(p) {
      p.target.closest("[" + n + "]") && v();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const m = ys(s.getAttribute(a));
    return m > 0 && (this._onInput = function(p) {
      const A = p.target;
      !i(A) || !A.name || A.matches(c) || (g !== null && clearTimeout(g), g = setTimeout(u, m));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return g;
    }, h(), this;
  }
  o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const s = this._getInputTimer();
        s !== null && clearTimeout(s);
      }
      delete this.dom[e];
    }
  }, z(t, e, o, "ashlar-autosave", {
    attributes: d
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
  }, c = {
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
  }, d = /^(?:https?:|mailto:|\/|#)/i;
  function i(y) {
    return d.test(String(y ?? "").replace(/[\u0000-\u0020\u007f]/g, ""));
  }
  const o = {
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough"
  }, s = {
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
  let l = 0;
  function f(y) {
    return !!(o[y] || s[y] || r[y] || y === "link");
  }
  function g(y) {
    this.dom = y;
    const _ = this;
    if (this._textarea = y.querySelector("textarea"), !this._textarea)
      return j("[ashlar-editor] No <textarea> found inside", y), this;
    const E = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), E && this._surface.setAttribute("data-ashlar-placeholder", E);
    const w = this._textarea.id;
    if (w) {
      const k = y.querySelector('label[for="' + w + '"]');
      k && (k.id || (k.id = w + "-label"), this._surface.setAttribute("aria-labelledby", k.id));
    }
    this._surface.id = w ? w + "-surface" : "ashlar-editor-surface-" + ++l;
    const b = this._textarea.value.trim();
    b && this._setSurfaceHTML(b) && this._syncToTextarea();
    const T = y.querySelector('[role="toolbar"]');
    if (T && T.nextSibling ? y.insertBefore(this._surface, T.nextSibling) : y.appendChild(this._surface), T) {
      T.setAttribute("aria-controls", this._surface.id);
      const k = T.querySelectorAll("[data-ashlar-editor-action]");
      for (let x = 0; x < k.length; x++) {
        const D = k[x].getAttribute("data-ashlar-editor-action");
        f(D) && k[x].setAttribute("aria-pressed", "false");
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
      const x = v(k.clipboardData);
      x && _._execEditCommand("insertHTML", x);
    }, this._onDragOver = function(k) {
      const x = k.dataTransfer;
      !x || !x.types.includes("text/html") && !x.types.includes("text/plain") || (k.preventDefault(), x.dropEffect = "copy");
    }, this._onDrop = function(k) {
      m(_, k);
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
    }, y.addEventListener("ashlar-editor:set-content", this._onSetContent);
    const L = this._textarea.form;
    return L && (this._onFormReset = function() {
      setTimeout(function() {
        _._setSurfaceHTML(_._textarea.value) && _._syncToTextarea(), q(y, "ashlar-editor:changed", {
          html: _._surface.innerHTML,
          target: y
        });
      }, 0);
    }, L.addEventListener("reset", this._onFormReset)), this;
  }
  g.prototype._setSurfaceHTML = function(y) {
    const _ = [], E = { mutated: !1 }, w = A(y == null ? "" : String(y), _, E);
    return this._surface.innerHTML !== w && (this._surface.innerHTML = w), _.length && vt(this.dom) && j("[ashlar-editor] Sanitizer removed: " + _.join(", "), this.dom), _.length > 0 || E.mutated;
  }, g.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, g.prototype._execEditCommand = function(y, _ = null) {
    const E = this._surface, w = E.innerHTML;
    let b = !1;
    const T = () => {
      b = !0;
    };
    E.addEventListener("input", T, !0);
    try {
      document.execCommand(y, !1, _);
    } finally {
      E.removeEventListener("input", T, !0);
    }
    !b && E.innerHTML !== w && this._onInput();
  }, g.prototype._execAction = function(y) {
    if (!(!y || G(this.dom, "ashlar-editor:before-change", {
      action: y,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), o[y])
        this._execEditCommand(o[y]);
      else if (s[y]) {
        const E = s[y], w = u(this._surface);
        w && w.toLowerCase() === E ? this._execEditCommand("formatBlock", "<p>") : this._execEditCommand("formatBlock", "<" + E + ">");
      } else r[y] ? this._execEditCommand(r[y]) : y === "link" ? R(this) : y === "unlink" ? this._execEditCommand("unlink") : y === "clear" && (this._execEditCommand("removeFormat"), this._execEditCommand("formatBlock", "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, g.prototype._updateActiveStates = function() {
    const y = this.dom.querySelector('[role="toolbar"]');
    if (!y) return;
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return;
    const E = _.anchorNode;
    if (!E || !this._surface.contains(E)) return;
    const w = y.querySelectorAll("[data-ashlar-editor-action]");
    for (let b = 0; b < w.length; b++) {
      const T = w[b], L = T.getAttribute("data-ashlar-editor-action");
      let k = !1;
      if (o[L])
        try {
          k = document.queryCommandState(o[L]);
        } catch {
        }
      else if (s[L]) {
        const x = u(this._surface);
        k = x && x.toLowerCase() === s[L];
      } else if (r[L])
        try {
          k = document.queryCommandState(r[L]);
        } catch {
        }
      else L === "link" && (k = !!h(_.anchorNode, "A", this._surface));
      if (f(L)) {
        const x = String(k);
        T.getAttribute("aria-pressed") !== x && T.setAttribute("aria-pressed", x);
      }
      k ? T.classList.contains("ashlar-editor-active") || T.classList.add("ashlar-editor-active") : T.classList.contains("ashlar-editor-active") && T.classList.remove("ashlar-editor-active");
    }
  }, g.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, g.prototype.setHTML = function(y) {
    this._surface && (this._setSurfaceHTML(y), this._syncToTextarea(), q(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("dragover", this._onDragOver), this._surface.removeEventListener("drop", this._onDrop), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const y = this.dom.querySelector('[role="toolbar"]');
    y && (y.removeEventListener("mousedown", this._onMousedownToolbar), y.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent);
    const _ = this._textarea ? this._textarea.form : null;
    if (_ && this._onFormReset && _.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const E = this.dom.querySelector(".ashlar-editor__link-popover");
      E && E.remove();
    }
    delete this.dom[e];
  };
  function u(y) {
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return null;
    let E = _.anchorNode;
    if (!E) return null;
    for (; E && E !== y; ) {
      if (E.nodeType === 1) {
        const w = E.tagName;
        if (w === "H2" || w === "H3" || w === "H4" || w === "BLOCKQUOTE" || w === "PRE" || w === "P")
          return w;
      }
      E = E.parentNode;
    }
    return null;
  }
  function h(y, _, E) {
    for (; y && y !== E; ) {
      if (y.nodeType === 1 && y.tagName === _)
        return y;
      y = y.parentNode;
    }
    return null;
  }
  function v(y) {
    if (!y) return "";
    const _ = y.getData("text/html");
    if (_) return A(_);
    const E = y.getData("text/plain");
    if (!E) return "";
    const w = E.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    return A("<p>" + w + "</p>");
  }
  function m(y, _) {
    var k, x;
    if (_.defaultPrevented) return;
    _.preventDefault();
    const E = v(_.dataTransfer);
    if (!E) return;
    const w = y._surface, b = (k = document.caretPositionFromPoint) == null ? void 0 : k.call(document, _.clientX, _.clientY);
    let T = document.createRange();
    b ? T.setStart(b.offsetNode, b.offset) : T = ((x = document.caretRangeFromPoint) == null ? void 0 : x.call(document, _.clientX, _.clientY)) || T, w.contains(T.startContainer) || (T.selectNodeContents(w), T.collapse(!1)), w.focus({ preventScroll: !0 });
    const L = document.getSelection();
    L.removeAllRanges(), L.addRange(T), y._execEditCommand("insertHTML", E);
  }
  function p(y, _) {
    y && y.indexOf(_) === -1 && y.push(_);
  }
  function A(y, _, E) {
    const w = document.createElement("template");
    return w.innerHTML = y, S(w.content, _, E), w.innerHTML;
  }
  function S(y, _, E) {
    const w = Array.from(y.childNodes);
    for (let b = 0; b < w.length; b++) {
      const T = w[b];
      if (T.nodeType === 3) continue;
      if (T.nodeType !== 1) {
        E && (E.mutated = !0), y.removeChild(T);
        continue;
      }
      const L = T.tagName, k = L.toLowerCase();
      if (T.namespaceURI !== "http://www.w3.org/1999/xhtml" || c[L]) {
        p(_, k), E && (E.mutated = !0), y.removeChild(T);
        continue;
      }
      if (a[L]) {
        const x = Array.from(T.attributes);
        for (let D = 0; D < x.length; D++) {
          const O = x[D].name;
          if (L === "A" && O === "href") {
            const F = T.getAttribute("href") || "";
            if (!i(F))
              p(_, "a[href]"), E && (E.mutated = !0), T.removeAttribute("href");
            else {
              const P = F.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
              P !== F && (T.setAttribute("href", P), E && (E.mutated = !0));
            }
          } else {
            if (L === "A" && O === "rel" && T.getAttribute("rel") === "noopener noreferrer")
              continue;
            p(_, k + "[" + O + "]"), E && (E.mutated = !0), T.removeAttribute(O);
          }
        }
        L === "A" && T.getAttribute("rel") !== "noopener noreferrer" && (T.setAttribute("rel", "noopener noreferrer"), E && (E.mutated = !0)), S(T, _, E);
      } else {
        for (S(T, _, E), p(_, k), E && (E.mutated = !0); T.firstChild; )
          y.insertBefore(T.firstChild, T);
        y.removeChild(T);
      }
    }
  }
  function C(y, _) {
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
    E && (_.preventDefault(), y._execAction(E));
  }
  function R(y) {
    const _ = window.getSelection();
    if (!_ || _.rangeCount === 0) return;
    const E = h(_.anchorNode, "A", y._surface), w = _.getRangeAt(0).cloneRange();
    y._closeLinkPopover && y._closeLinkPopover();
    const b = rt(y.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!b) return;
    const T = b.firstElementChild;
    if (!T) return;
    const L = T.querySelector('input[type="url"]'), k = T.querySelector('[data-ashlar-editor-action="confirm-link"]'), x = T.querySelector('[data-ashlar-editor-action="cancel-link"]');
    E && (L.value = E.getAttribute("href") || "");
    const D = y.dom.querySelector('[role="toolbar"]');
    D ? D.after(T) : y.dom.insertBefore(T, y._surface), L.focus();
    function O() {
      const V = window.getSelection();
      V.removeAllRanges(), V.addRange(w);
    }
    function F() {
      document.removeEventListener("mousedown", K), y._closeLinkPopover = null, T.remove();
    }
    function P() {
      const V = L.value.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
      if (F(), O(), y._surface.focus(), !(V && !i(V)))
        if (V)
          if (E)
            E.setAttribute("href", V), E.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea(), q(y.dom, "ashlar-editor:changed", {
              html: y._textarea.value,
              target: y.dom
            });
          else {
            y._execEditCommand("createLink", V);
            const J = window.getSelection();
            if (J && J.anchorNode) {
              const tt = h(J.anchorNode, "A", y._surface);
              tt && (tt.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea());
            }
          }
        else E && y._execEditCommand("unlink");
    }
    function H() {
      F(), O(), y._surface.focus();
    }
    function U() {
      F();
    }
    function K(V) {
      const J = y.dom.contains(V.target) && V.target.closest('[data-ashlar-editor-action="link"]');
      !T.contains(V.target) && !J && U();
    }
    y._closeLinkPopover = F, k.addEventListener("click", P), x.addEventListener("click", H), L.addEventListener("keydown", function(V) {
      V.key === "Enter" ? (V.preventDefault(), P()) : V.key === "Escape" && (V.preventDefault(), H());
    }), document.addEventListener("mousedown", K);
  }
  z(t, e, g, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(a) {
    const c = {}, d = a.dataset;
    for (const i in d) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const o = i.slice(10);
      o && (c[o.charAt(0).toLowerCase() + o.slice(1)] = d[i]);
    }
    return c;
  }
  function n(a, c) {
    const d = window.CSS && CSS.escape ? CSS.escape(c) : c, i = document.querySelectorAll('[data-ashlar-fill-id="' + d + '"]');
    if (i.length === 0) return null;
    for (let o = 0; o < i.length; o++) {
      const s = i[o].getAttribute("data-ashlar-fill-form");
      if (s) {
        const r = document.getElementById(s);
        if (r && a.contains(r)) return i[o];
      }
    }
    return i[0];
  }
  document.addEventListener("click", function(a) {
    if (a.ctrlKey || a.metaKey || a.button === 1) return;
    const c = a.target.closest("[data-ashlar-fill-form]");
    if (!c) return;
    const d = c.getAttribute("data-ashlar-fill-form"), i = document.getElementById(d);
    if (!i) return;
    const o = e(c), s = Object.keys(o).length > 0;
    window.Ashlar.ashlarFill(i, s ? o : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const c = a.detail;
    if (!c) return;
    const d = a.target, i = c.id;
    if (i == null) {
      window.Ashlar.ashlarFill(d, null);
      return;
    }
    const o = n(d, i);
    if (!o) return;
    const s = e(o);
    window.Ashlar.ashlarFill(d, s);
  });
})();
function bs(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: Q, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = Y(n), c = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(i) {
    if (i.tagName !== "INPUT")
      return j("[ashlar-slug] Can only be applied to <input>, got:", i.tagName), this;
    const o = i.form;
    if (!o)
      return j("[ashlar-slug] Slug input is not inside a <form>:", i), this;
    X(this, i, a);
    const s = o.elements[this.sourceName];
    if (!s)
      return j('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', i), this;
    if (typeof s.addEventListener != "function")
      return j('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', i), this;
    this.dom = i, this.form = o, this.source = s, this._pristine = i.value === "", this._mirroring = !1;
    const r = this;
    return An(i, c, {
      get: function() {
        return c.get.call(i);
      },
      set: function(l) {
        c.set.call(i, l), r._mirroring || (r._pristine = l === "" || l === null || l === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = r.dom.value === "");
    }, this._onFormReset = function() {
      setTimeout(function() {
        r._pristine = r.dom.value === "";
      }, 0);
    }, s.addEventListener("input", this._onSource), i.addEventListener("input", this._onSlug), o.addEventListener("reset", this._onFormReset), this._pristine && s.value && s.value.trim() !== "" && this._mirror(), this;
  }
  d.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = bs(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", c), delete this.dom[e]);
  }, z(t, e, d, "ashlar-slug", {
    attributes: n
  });
})();
function vs(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), c = Math.floor((a - n) / 1e3), d = Math.abs(c);
  return d < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : d < 60 ? { value: c, unit: "second", isOlderThanMonth: !1 } : d < 3600 ? { value: Math.round(c / 60), unit: "minute", isOlderThanMonth: !1 } : d < 86400 ? { value: Math.round(c / 3600), unit: "hour", isOlderThanMonth: !1 } : d < 604800 ? { value: Math.round(c / 86400), unit: "day", isOlderThanMonth: !1 } : d < 2592e3 ? { value: Math.round(c / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(c / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function _e(t, e, n = /* @__PURE__ */ new Date()) {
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
  }, a = {}, c = {};
  function d(b) {
    return b.getAttribute("data-ashlar-time-locale") || Z(b);
  }
  function i(b, T) {
    const L = (b || "") + "|" + JSON.stringify(T);
    return a[L] || (a[L] = new Intl.DateTimeFormat(b, T)), a[L];
  }
  function o(b) {
    const T = b || "";
    return c[T] || (c[T] = new Intl.RelativeTimeFormat(b, { numeric: "auto", style: "narrow" })), c[T];
  }
  const s = /* @__PURE__ */ new Set();
  let r = null;
  function l() {
    r || (r = setInterval(g, 6e4));
  }
  function f() {
    r && (clearInterval(r), r = null);
  }
  function g() {
    for (const b of s) {
      if (!document.body.contains(b.dom)) {
        s.delete(b);
        continue;
      }
      A(b);
    }
    s.size === 0 && f();
  }
  function u(b, T) {
    const L = Rt(T), k = (T || "").toLowerCase().split("-")[0], x = i(T, _e("full", b)), D = x.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (L && D !== k && L.monthsLong) {
      const O = L.monthsLong[b.getMonth()], F = b.getDate(), P = b.getFullYear(), H = String(b.getHours()).padStart(2, "0"), U = String(b.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${H}:${U}`;
    }
    return x.format(b);
  }
  function h(b, T) {
    const L = _e("short", b), k = Rt(T), x = (T || "").toLowerCase().split("-")[0], D = i(T, L), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && O !== x && k.monthsShort) {
      const F = k.monthsShort[b.getMonth()], P = b.getDate(), H = L.year ? " " + b.getFullYear() : "";
      return `${P} ${F}${H}`;
    }
    return D.format(b);
  }
  function v(b, T) {
    return i(T, _e("date", b)).format(b);
  }
  function m(b, T) {
    return i(T, _e("time", b)).format(b);
  }
  function p(b, T) {
    const L = vs(b);
    return L.isOlderThanMonth ? h(b, T) : o(T).format(L.value, L.unit);
  }
  function A(b) {
    const T = b.dom.getAttribute("datetime");
    if (!T) return;
    const L = at(T);
    if (!L) return;
    const k = b.dom.getAttribute(t) || "short", x = d(b.dom);
    let D;
    switch (k) {
      case "relative":
        D = p(L, x);
        break;
      case "full":
        D = u(L, x);
        break;
      case "date":
        D = v(L, x);
        break;
      case "time":
        D = m(L, x);
        break;
      default:
        D = h(L, x);
        break;
    }
    b._formattedText = D, b.dom.textContent !== D && (b.dom.textContent = D), k !== "full" && (b.dom.title = u(L, x));
  }
  const S = /* @__PURE__ */ new Set();
  let C = !1;
  function R() {
    $t(), !C && (C = !0, document.addEventListener("ashlar-core:locale-change", function() {
      S.forEach(function(b) {
        A(b);
      });
    }));
  }
  function y(b) {
    return this.dom = b, S.add(this), R(), A(this), b.getAttribute(t) === "relative" && (s.add(this), l()), this;
  }
  y.prototype.render = function() {
    A(this);
  }, y.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && f(), delete this.dom[e];
  };
  function _(b) {
    const T = b[e];
    if (!T) return;
    b.getAttribute(t) === "relative" ? (s.add(T), l()) : (s.delete(T), s.size === 0 && f()), A(T);
  }
  function E(b) {
    b.nodeType === 1 && b.hasAttribute && b.hasAttribute(t) && b[e] && A(b[e]);
  }
  function w(b) {
    const T = b[e];
    T && b.textContent !== T._formattedText && A(T);
  }
  z(t, e, y, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: _,
    onSubtreeChange: w,
    onInit: E
  });
})();
function ws(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: a, direction: c } = e, d = c === "desc", i = t.map((s) => s ? s[a] : void 0), o = Fe(i);
  return [...t].sort((s, r) => {
    const l = s ? s[a] : void 0, f = r ? r[a] : void 0, g = Pe(l, f, o, n);
    return d ? -g : g;
  });
}
function Ra(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((a) => Array.isArray(e[a]) && e[a].length > 0);
  return n.length ? t.filter((a) => a ? n.every((c) => qn(a[c], e[c])) : !1) : t;
}
function As(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = un(e);
  return a.length ? t.filter((c) => c ? a.every(
    (d) => n.some((i) => {
      const o = c[i];
      return o != null && Jr(String(o), [d]);
    })
  ) : !1) : t;
}
function Es(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((d) => d && d[e] != null ? parseFloat(d[e]) : NaN).filter((d) => Number.isFinite(d)), c = a.reduce((d, i) => d + i, 0);
  return n === "sum" ? c : n === "avg" && a.length ? c / a.length : 0;
}
function Ss(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const c = t.length;
  let d = t;
  e.filters && (d = Ra(d, e.filters)), e.search && (d = As(d, e.search, n));
  const i = d.length;
  if (e.sort && (d = ws(d, e.sort, a)), e.offset || e.limit) {
    const o = e.offset || 0, s = e.limit || d.length;
    d = d.slice(o, o + s);
  }
  return { records: d, total: c, filtered: i };
}
function Ts(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [c, d] of Object.entries(e))
      if (typeof d == "function")
        try {
          a[c] = d(n);
        } catch {
          a[c] = void 0;
        }
    return a;
  });
}
function ks(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const c of Object.keys(e || {})) {
    if (!t.includes(c)) return !0;
    const d = e[c] && e[c].indexes || [], i = n && n[c] || [];
    if (d.some((o) => !i.includes(o))) return !0;
  }
  return !1;
}
function fr(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function Cs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const a = /* @__PURE__ */ new Map();
    for (const c of n) {
      const d = c == null ? void 0 : c.id;
      if (typeof d != "string" && typeof d != "number") return null;
      a.set(d, c);
    }
    return Array.from(a.values()).sort((c, d) => typeof c.id != typeof d.id ? typeof c.id == "number" ? -1 : 1 : c.id < d.id ? -1 : c.id > d.id ? 1 : 0);
  } catch {
    return null;
  }
}
const xt = "ashlar_data_store";
function Ls({ name: t = xt, getIdb: e, getRequiredStores: n, metaStore: a, onBlocked: c, warn: d }) {
  const i = typeof t == "string" && t.trim() ? t.trim() : xt;
  let o = null, s = null;
  function r(f) {
    const g = () => {
      o === f && (o = null, s = null);
    };
    f.onversionchange = () => {
      f.close(), g();
    }, f.onclose = g, o = f, s = null;
  }
  function l() {
    if (o) return Promise.resolve(o);
    if (s) return s;
    const f = e();
    if (!f)
      return d("[ashlar-data-store] IndexedDB is not available in this environment"), Promise.resolve(null);
    let g;
    try {
      g = f.open(i);
    } catch {
      return d("[ashlar-data-store] IndexedDB open failed"), Promise.resolve(null);
    }
    const u = new Promise((h) => {
      const v = (A) => {
        s === u && (s = null), d(A), h(null);
      }, m = n(), p = Object.keys(m);
      g.onerror = () => v("[ashlar-data-store] IndexedDB open failed"), g.onsuccess = (A) => {
        const S = A.target.result;
        try {
          const C = Array.from(S.objectStoreNames), R = p.filter((L) => C.includes(L));
          let y = {};
          if (R.length > 0) {
            const L = S.transaction(R, "readonly");
            for (const k of R)
              y[k] = Array.from(L.objectStore(k).indexNames);
          }
          if (!ks(C, m, y, a))
            return r(S), h(S);
          const E = S.version;
          S.close();
          const w = f.open(i, E + 1);
          let b = !1, T = null;
          w.onblocked = () => {
            d("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), c(), T || (T = setTimeout(() => {
              b || (b = !0, v("[ashlar-data-store] Database upgrade timed out while blocked"));
            }, 5e3));
          }, w.onerror = () => {
            b || (T && clearTimeout(T), b = !0, v("[ashlar-data-store] Database upgrade failed"));
          }, w.onupgradeneeded = (L) => {
            const k = L.target.result, x = L.target.transaction;
            k.objectStoreNames.contains(a) || k.createObjectStore(a, { keyPath: "key" });
            for (const D of p)
              if (k.objectStoreNames.contains(D)) {
                const O = x.objectStore(D);
                for (const F of m[D].indexes)
                  O.indexNames.contains(F) || O.createIndex(F, F, { unique: !1 });
              } else {
                const O = k.createObjectStore(D, { keyPath: "id" });
                for (const F of m[D].indexes)
                  O.createIndex(F, F, { unique: !1 });
              }
          }, w.onsuccess = (L) => {
            if (b) {
              L.target.result && L.target.result.close();
              return;
            }
            T && clearTimeout(T), b = !0;
            const k = L.target.result;
            r(k), h(k);
          };
        } catch {
          try {
            S && S.close();
          } catch {
          }
          v("[ashlar-data-store] Database upgrade failed");
        }
      };
    });
    return s = u, u;
  }
  return { get: l };
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(I, M, N) {
    const W = I.getAttribute(M);
    if (W === "never" || W === "-1") return -1;
    const B = parseInt(W, 10);
    return isNaN(B) ? N : B;
  }
  const a = {
    "data-ashlar-data-store": { type: "marker", effect: He, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-db": { type: "string", fallback: xt, effect: He, description: "IndexedDB database name (namespace). All data-store elements on a page must use the same value." },
    "data-ashlar-data-store-indexes": { type: "list", effect: He, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: kn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Ct, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, c = Y(a), d = "_meta", i = "1.0", o = /* @__PURE__ */ Object.create(null);
  function s(I) {
    I && I.name === "QuotaExceededError" && q(document, "ashlar-data-store:quota-exceeded", { error: I });
  }
  function r() {
    const I = {};
    for (const M of document.querySelectorAll(`[${t}]`)) {
      const N = M.id;
      if (N) {
        const W = M.getAttribute("data-ashlar-data-store-indexes") || "";
        I[N] = {
          indexes: W.split(",").map((B) => B.trim()).filter(Boolean)
        };
      }
    }
    return I;
  }
  let l = null, f = null;
  function g(I) {
    if (!I) return xt;
    const M = I.getAttribute("data-ashlar-data-store-db");
    if (M === null) return xt;
    const N = M.trim();
    return N || (j('[ashlar-data-store] Empty data-ashlar-data-store-db attribute — falling back to "' + xt + '"', I), xt);
  }
  function u(I) {
    if (f) return f;
    const M = I || (typeof document < "u" ? document.querySelector(`[${t}]`) : null);
    return l = g(M), f = Ls({
      name: l,
      getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
      getRequiredStores: r,
      metaStore: d,
      onBlocked: () => q(document, "ashlar-data-store:blocked", { db: l }),
      warn: (N) => j(N)
    }), f;
  }
  const h = () => u().get();
  async function v(I) {
    if (!fe() || !I) return I;
    const M = { ...I }, N = M.id, W = await ci(M);
    return !W || !W.encrypted ? I : {
      ...W,
      id: N
    };
  }
  async function m(I) {
    return !I || !I.encrypted || !fe() ? I : di(I, { silent: !0 });
  }
  const p = (I, M) => h().then((N) => N ? N.transaction(I, M).objectStore(I) : null);
  function A(I) {
    return new Promise((M, N) => {
      I.onsuccess = () => M(I.result), I.onerror = () => N(I.error);
    });
  }
  const S = (I) => p(I, "readonly").then((M) => M ? A(M.getAll()) : []).then((M) => fe() ? Promise.all(M.map((N) => m(N))) : M), C = (I) => {
    if (typeof I == "string" && I.trim() !== "") {
      const M = Number(I);
      return Number.isFinite(M) && String(M) === I.trim() ? M : void 0;
    }
    if (typeof I == "number" && Number.isFinite(I)) return String(I);
  }, R = (I, M) => p(I, "readonly").then((N) => N ? A(N.get(M)).then((W) => {
    if (W !== void 0) return W;
    const B = C(M);
    return B === void 0 ? null : A(N.get(B));
  }) : null).then((N) => N ? m(N) : null), y = (I) => p(I, "readonly").then((M) => M ? A(M.count()) : 0), _ = (I) => p(d, "readonly").then((M) => M ? A(M.get(I)) : null);
  function E(I) {
    if (I._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function w(I, {
    records: M = [],
    ids: N = [],
    resolveIds: W = !1,
    reset: B = !1,
    snapshot: $ = !0,
    syncedAt: Et = I.lastSyncedAt,
    total: ce
  } = {}) {
    E(I);
    const Bt = fe() ? await Promise.all(M.map(v)) : M, de = await h();
    if (E(I), !de) throw new Error("IndexedDB is unavailable");
    const St = I._writing = de.transaction($ ? [I._name, d] : I._name, "readwrite"), Fn = new Promise((ut, Xt) => {
      St.oncomplete = ut, St.onabort = () => Xt(St.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const ut = St.objectStore(I._name);
      B && ut.clear();
      for (const Ut of Bt) ut.put(Ut);
      if (W && N.length) {
        const Ut = await Promise.all(N.map((ue) => A(ut.getKey(ue))));
        N = N.map((ue, Fa) => Ut[Fa] === void 0 ? C(ue) : ue);
      }
      for (const Ut of N) Ut !== void 0 && ut.delete(Ut);
      const Xt = ce !== void 0 ? ce : await A(ut.count());
      return $ && St.objectStore(d).put({
        key: I._name,
        schema_version: i,
        last_synced_at: Et,
        has_cache: !B || Et !== null,
        record_count: Xt
      }), await Fn, E(I), Xt;
    } catch (ut) {
      try {
        St.abort();
      } catch {
      }
      throw await Fn.catch(() => {
      }), I._destroyed || s(St.error || ut), St.error || ut;
    } finally {
      I._writing = null;
    }
  }
  function b(I) {
    if (this.dom = I, this._name = I.id, this._name || j("[ashlar-data-store] missing id — the store cannot be addressed", I), X(this, I, c), !f)
      u(I);
    else {
      const M = g(I);
      M !== l && j(`[ashlar-data-store] Conflicting data-ashlar-data-store-db="${M}" on #${this._name || "(anonymous)"} ignored — using "${l}"`, I);
    }
    return this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), o[this._name] = this, T(this), this.ready = U(this), this;
  }
  function T(I) {
    I._handlers = {
      create: (M) => k(I, "create", M.detail, () => D(I, M.detail)),
      update: (M) => k(I, "update", M.detail, () => O(I, M.detail)),
      delete: (M) => k(I, "delete", M.detail, () => F(I, M.detail)),
      "bulk-delete": (M) => k(I, "bulk-delete", M.detail, () => P(I, M.detail)),
      "force-sync": () => I.forceSync(),
      "apply-query": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records)) return;
        const W = I.applyQuery(N.records, N.meta);
        typeof N.respondWith == "function" && N.respondWith(W);
      },
      "apply-sync": (M) => {
        const N = M.detail;
        if (!Array.isArray(N == null ? void 0 : N.records) || !Array.isArray(N.deletedIds)) return;
        const W = I.applySync(N.records, N.deletedIds, N.syncedAt, N.meta);
        typeof N.respondWith == "function" && N.respondWith(W);
      },
      "sync-failed": (M) => {
        I.isSyncing = !1, q(I.dom, "ashlar-data-store:sync-error", {
          store: I._name,
          error: M.detail && M.detail.error,
          status: M.detail && M.detail.status
        });
      }
    };
    for (const [M, N] of Object.entries(I._handlers))
      I.dom.addEventListener(`ashlar-data-store:request-${M}`, N);
  }
  function L(I, M) {
    const N = I._mutationChain.then(async () => (E(I), await I.ready, E(I), M()));
    return I._mutationChain = N.then(() => {
    }, () => {
    }), N;
  }
  function k(I, M, N, W) {
    return L(I, async () => {
      if (await I._population, E(I), I.initializationError) throw I.initializationError;
      return W();
    }).catch((B) => {
      I._destroyed || (console.error("[ashlar-data-store] " + M + " failed:", B), q(I.dom, "ashlar-data-store:mutation-error", {
        store: I._name,
        action: M,
        requestId: N && N.requestId,
        error: B
      }));
    });
  }
  async function x(I, M) {
    const N = await w(I, M);
    E(I), I.totalCount = N, I.hasCache = I.isLoaded = I.canServe = !0;
  }
  async function D(I, { tempId: M, data: N = {}, requestId: W } = {}) {
    const B = { ...N, id: M };
    await x(I, { records: [B] }), I._destroyed || q(I.dom, "ashlar-data-store:created", { store: I._name, record: B, tempId: M, requestId: W });
  }
  async function O(I, { id: M, data: N = {}, requestId: W } = {}) {
    const B = await R(I._name, M);
    if (!B) throw new Error(`Record not found: ${M}`);
    const $ = { ...B, ...N, id: N.id === void 0 ? B.id : N.id };
    await x(I, { records: [$], ids: $.id !== B.id ? [B.id] : [] }), I._destroyed || q(I.dom, "ashlar-data-store:updated", { store: I._name, record: $, previous: B, requestId: W });
  }
  async function F(I, { id: M, requestId: N } = {}) {
    const W = await R(I._name, M);
    W && await x(I, { ids: [W.id] }), I._destroyed || q(I.dom, "ashlar-data-store:deleted", {
      store: I._name,
      id: W ? W.id : M,
      requestId: N,
      ...!W && { missing: !0 }
    });
  }
  async function P(I, { ids: M = [], requestId: N } = {}) {
    const B = (await Promise.all(M.map(($) => R(I._name, $)))).filter(Boolean).map(($) => $.id);
    B.length && await x(I, { ids: B }), I._destroyed || q(I.dom, "ashlar-data-store:deleted", { store: I._name, ids: B, requestId: N });
  }
  function H(I) {
    let M = null;
    const N = I.dom.getAttribute("data-ashlar-data-store-seed");
    if (N && (M = document.getElementById(N), !M))
      try {
        M = document.querySelector(N);
      } catch {
      }
    return M || (M = I.dom.querySelector('script[type="application/json"]') || I.dom.querySelector("script")), M && M.textContent ? Cs(M.textContent) : null;
  }
  function U(I) {
    const M = H(I);
    return I._seedRecords = M, I._population = Promise.resolve(), M ? (I.lastSyncedAt = Math.floor(Date.now() / 1e3), I.totalCount = M.length, I.hasCache = !0, I.isLoaded = !0, I.canServe = !0, I.isInitialized = !0, I._readyTimer = setTimeout(() => {
      I._destroyed || (q(I.dom, "ashlar-data-store:ready", { store: I._name, count: I.totalCount, source: "seed" }), I._destroyed || q(I.dom, "ashlar-data-store:initialized", { store: I._name, hasCache: !0, lastSyncedAt: I.lastSyncedAt, count: I.totalCount, source: "seed" }));
    }, 0), I._population = h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return w(I, { records: M, reset: !0 });
    }).then(() => {
      I._destroyed || (I._seedRecords = null);
    }), I._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : h().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return _(I._name);
    }).then(async (N) => {
      if (!I._destroyed) {
        if (N && N.schema_version !== i) {
          if (await w(I, { reset: !0 }), I._destroyed) return;
          N = null;
        }
        I.lastSyncedAt = (N == null ? void 0 : N.last_synced_at) || null, I.totalCount = (N == null ? void 0 : N.record_count) || 0, I.hasCache = (N == null ? void 0 : N.has_cache) === !0 || I.totalCount > 0, !(I.hasCache && (I.isLoaded = I.canServe = !0, q(I.dom, "ashlar-data-store:ready", { store: I._name, count: I.totalCount, source: "cache" }), I._destroyed)) && (I.isInitialized = !0, q(I.dom, "ashlar-data-store:initialized", { store: I._name, hasCache: I.hasCache, lastSyncedAt: I.lastSyncedAt, count: I.totalCount }));
      }
    }).catch((N) => {
      if (!I._destroyed)
        return I.isInitialized = !0, I.isLoaded = !1, I.canServe = !1, I.hasCache = !1, I.isSyncing = !1, I.initializationError = N, q(I.dom, "ashlar-data-store:initialization-error", { store: I._name, error: N }), { ok: !1, error: N };
    });
  }
  function K(I) {
    I.isSyncing = !0, q(I.dom, "ashlar-data-store:request-remote-sync", { since: I.lastSyncedAt });
  }
  const V = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function J(I, M, N) {
    return Es(I, M, N);
  }
  function tt(I, M) {
    return Ts(M, I.presenters && I.presenters.computed);
  }
  function _t(I, M, N) {
    return Ss(M, N, I._searchFields, V);
  }
  const Pt = (I) => I._seedRecords ? Promise.resolve(I._seedRecords) : S(I._name), Oa = (I, M) => {
    if (!I._seedRecords) return R(I._name, M);
    const N = C(M), W = I._seedRecords.find((B) => B.id === M) || (N === void 0 ? null : I._seedRecords.find((B) => B.id === N));
    return Promise.resolve(W || null);
  };
  function Nn(I) {
    I._seedRecords = null, I._population = Promise.resolve();
  }
  b.prototype.getAll = function(I = {}) {
    const M = this;
    return Pt(M).then((N) => {
      const W = _t(M, N, I);
      return {
        data: tt(M, W.records),
        total: W.total,
        filtered: W.filtered
      };
    });
  }, b.prototype.getById = function(I) {
    return Oa(this, I).then((M) => M ? tt(this, [M])[0] : null);
  }, b.prototype.count = function(I) {
    return !(I && Object.keys(I).length > 0) && !this._seedRecords ? y(this._name) : Pt(this).then((N) => Ra(N, I).length);
  }, b.prototype.aggregate = function(I, M) {
    return Pt(this).then((N) => J(N, I, M));
  }, b.prototype.setPresenters = function(I) {
    this.presenters = I;
  }, Object.defineProperty(b.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), b.prototype.applySync = function(I, M, N, W) {
    W = W || {};
    const B = this;
    return L(B, async () => {
      await B._population;
      const $ = await w(B, { records: I, ids: M, resolveIds: !0, syncedAt: N, total: W.total });
      E(B), B.totalCount = $, B.hasCache = !0;
      const Et = !B.isLoaded;
      return B.isLoaded = !0, B.canServe = !0, B.isSyncing = !1, B.lastSyncedAt = N, Et ? (q(B.dom, "ashlar-data-store:loaded", { store: B._name, count: B.totalCount, meta: W }), B._destroyed || q(B.dom, "ashlar-data-store:ready", { store: B._name, count: B.totalCount, source: "server", meta: W })) : q(B.dom, "ashlar-data-store:synced", {
        store: B._name,
        added: I.length,
        deleted: M.length,
        changed: !0,
        meta: W
      }), { ok: !0 };
    }).catch(($) => {
      if (B._destroyed) return fr($);
      B.isSyncing = !1;
      const Et = $ && $.message ? $.message : String($);
      return console.error("[ashlar-data-store] applySync failed:", $), q(B.dom, "ashlar-data-store:sync-error", {
        store: B._name,
        error: Et
      }), fr($);
    });
  }, b.prototype.applyQuery = function(I, M) {
    M = M || {};
    const N = this;
    return L(N, async () => {
      try {
        await N._population;
      } catch {
        return N._destroyed ? [] : tt(N, I);
      }
      const W = await w(N, { records: I, snapshot: !1, total: M.total });
      return E(N), N.totalCount = W, I.length > 0 && (N.canServe = !0), tt(N, I);
    }).catch((W) => (N._destroyed || console.error("[ashlar-data-store] applyQuery failed:", W), []));
  }, b.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || K(this);
  }, b.prototype.fullReload = function() {
    const I = this;
    return L(I, async () => {
      await I._population.catch(() => {
      }), await w(I, { reset: !0, syncedAt: null }), Nn(I), I.isLoaded = I.hasCache = I.canServe = !1, I.lastSyncedAt = null, I.totalCount = 0, K(I);
    }).catch((M) => {
      if (!I._destroyed) throw M;
    });
  }, b.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [I, M] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ashlar-data-store:request-${I}`, M);
        this._handlers = null;
      }
      o[this._name] === this && delete o[this._name], delete this.dom[e];
    }
  };
  function Ma() {
    const I = Object.values(o);
    for (const B of I) clearTimeout(B._readyTimer);
    const M = I.map((B) => Promise.all([B.ready, B._population.catch(() => {
    }), B._mutationChain])), N = Promise.all(M).then(() => h()).then((B) => {
      if (!B) return !1;
      const $ = Array.from(B.objectStoreNames);
      return new Promise((Et, ce) => {
        const Bt = B.transaction($, "readwrite");
        $.forEach((de) => Bt.objectStore(de).clear()), Bt.oncomplete = () => Et(!0), Bt.onabort = () => ce(Bt.error);
      });
    }).then((B) => {
      B && I.forEach(($) => {
        $._destroyed || (Nn($), $.isLoaded = !1, $.canServe = !1, $.isInitialized = !0, $.initializationError = null, $.hasCache = !1, $.isSyncing = !1, $.lastSyncedAt = null, $.totalCount = 0);
      });
    }), W = N.catch(() => {
    });
    for (const B of I) B._mutationChain = W;
    return N;
  }
  const Na = "data-ashlar-data-store-frozen";
  function He(I, M) {
    I.setAttribute(Na, M);
  }
  const le = z(t, e, b, "ashlar-data-store", {
    attributes: a
  });
  le.clearAll = Ma, le.init = le, le.setStorageKey = $n, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = $n);
})();
const xs = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Lt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const a = String(e);
    return n === 0 ? a.replace(/\/+$/, "") : a.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function Rs(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, xs);
  if (e && typeof e == "object")
    for (const c in e)
      e[c] !== void 0 && e[c] !== null && e[c] !== "" && (n[c] = e[c]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((c) => {
    const d = t.filters[c];
    Array.isArray(d) && d.length > 0 && a.append(c, d.join(","));
  }), a.toString();
}
function qs(t, e, n) {
  let a = Lt(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function pr(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(u) {
    const h = u[e];
    h && h.refreshConfig();
  }
  function c(u) {
    return u.getAttribute("data-ashlar-api-path") || u.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const d = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: Q, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: c, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: c, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: Q, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = Y(d);
  function o(u) {
    return u.ok ? u.status === 204 ? null : u.json() : u.json().catch(() => null).then((h) => {
      const v = new Error("HTTP " + u.status + ": " + u.statusText);
      throw v.status = u.status, v.data = h, v;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function l(u, h) {
    return !u || h == null ? u || "query" : (s.has(u) || s.set(u, ++r), "page:" + s.get(u) + ":" + h);
  }
  function f(u) {
    return this.dom = u, X(this, u, i), u[e] = this, u[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, g(this), this;
  }
  f.prototype.refreshConfig = function() {
    const u = this.dom;
    this.credentials = "same-origin", this.headers = Ar(this.rawHeaders);
    const h = {}, v = u.getAttribute("data-ashlar-api-param-offset");
    v && (h.offset = v);
    const m = u.getAttribute("data-ashlar-api-param-limit");
    m && (h.limit = m);
    const p = u.getAttribute("data-ashlar-api-param-search");
    p && (h.search = p);
    const A = u.getAttribute("data-ashlar-api-param-sort-field");
    A && (h.sortField = A);
    const S = u.getAttribute("data-ashlar-api-param-sort-dir");
    S && (h.sortDir = S), this.paramKeys = h;
    const C = u.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = C !== null ? +C : 200, q(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, f.prototype._reqHeaders = function(u) {
    const h = Object.assign({}, this.headers);
    return !h.Accept && !h.accept && (h.Accept = "application/json"), !h["Content-Type"] && !h["content-type"] && (h["Content-Type"] = "application/json"), u && (h["X-Idempotency-Key"] = u), h;
  }, f.prototype.cancel = function(u) {
    return u && this._inflight.has(u) ? (this._inflight.get(u).abort(), this._inflight.delete(u), !0) : !1;
  }, f.prototype.fetchDelta = function(u, h) {
    const v = this;
    let m = Lt(v.baseUrl, v.path);
    u != null && u !== "" && (m += (m.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(u));
    const p = h || "sync";
    v._inflight.has(p) && v._inflight.get(p).abort();
    const A = new AbortController();
    return v._inflight.set(p, A), window.fetch(m, {
      method: "GET",
      headers: v._reqHeaders(),
      credentials: v.credentials,
      signal: A.signal
    }).then(o).finally(function() {
      v._inflight.get(p) === A && v._inflight.delete(p);
    });
  }, f.prototype.query = function(u, h) {
    const v = this, m = Rs(u, v.paramKeys), p = qs(v.baseUrl, v.path, m), A = l(h, u && u.offset);
    v._inflight.has(A) && v._inflight.get(A).abort();
    const S = new AbortController();
    return v._inflight.set(A, S), window.fetch(p, {
      method: "GET",
      headers: v._reqHeaders(),
      credentials: v.credentials,
      signal: S.signal
    }).then(o).finally(function() {
      v._inflight.get(A) === S && v._inflight.delete(A);
    });
  }, f.prototype.create = function(u, h, v) {
    const m = this;
    return window.fetch(Lt(m.baseUrl, h || m.path), {
      method: "POST",
      headers: m._reqHeaders(v),
      credentials: m.credentials,
      body: JSON.stringify(u)
    }).then(o);
  }, f.prototype.update = function(u, h, v, m, p) {
    const A = this;
    v != null && (h = Object.assign({}, h, { expected_version: v }));
    const S = m ? Lt(A.baseUrl, m) : Lt(A.baseUrl, A.path, u);
    return window.fetch(S, {
      method: "PUT",
      headers: A._reqHeaders(p),
      credentials: A.credentials,
      body: JSON.stringify(h)
    }).then(o);
  }, f.prototype.delete = function(u, h, v) {
    const m = this;
    return window.fetch(Lt(m.baseUrl, h || m.path, u), {
      method: "DELETE",
      headers: m._reqHeaders(v),
      credentials: m.credentials
    }).then(o);
  }, f.prototype.bulkDelete = function(u, h, v) {
    const m = this;
    return window.fetch(Lt(m.baseUrl, h || m.path, "bulk-delete"), {
      method: "DELETE",
      headers: m._reqHeaders(v),
      credentials: m.credentials,
      body: JSON.stringify({ ids: u })
    }).then(o);
  };
  function g(u) {
    u._handlers = {
      sync: function(h) {
        const v = h.detail || {}, m = v.meta && v.meta.targetEl ? v.meta.targetEl : null;
        u.fetchDelta(v.since, m).then(function(p) {
          q(u.dom, "ashlar-api-connector:fetched", { data: p, since: v.since, meta: v.meta || null });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: p.message,
            status: p.status || 0,
            data: p.data || null,
            since: v.since,
            meta: v.meta || null
          });
        });
      },
      query: function(h) {
        const v = h.detail || {}, m = v.query || v, p = v.meta && v.meta.targetEl ? v.meta.targetEl : null, A = l(p, m.offset), S = u.queryDebounce;
        function C(y, _, E) {
          u.query(_, E).then(function(w) {
            const b = w || {};
            q(u.dom, "ashlar-api-connector:fetched", {
              data: b.data || (Array.isArray(b) ? b : []),
              total: b.total,
              filtered: b.filtered,
              offset: _.offset,
              queryGen: _.queryGen,
              meta: y.meta || null
            });
          }).catch(function(w) {
            w && w.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
              action: "query",
              error: w.message,
              status: w.status || 0,
              data: w.data || null,
              meta: y.meta || null
            });
          });
        }
        if (S === 0) {
          C(v, m, p);
          return;
        }
        u._queryTimers.has(A) && clearTimeout(u._queryTimers.get(A));
        const R = setTimeout(function() {
          u._queryTimers.delete(A), C(v, m, p);
        }, S);
        u._queryTimers.set(A, R);
      },
      cancel: function(h) {
        const v = h.detail || {}, m = v.meta && v.meta.targetEl ? v.meta.targetEl : v.targetEl || v.key;
        m && u.cancel(m);
      },
      create: function(h) {
        const v = h.detail || {};
        u.create(v.data, v.url, v.idempotencyKey).then(function(m) {
          const p = pr(m);
          q(u.dom, "ashlar-api-connector:created", {
            record: p.record,
            tempId: v.tempId,
            message: p.message,
            meta: v.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "create",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            tempId: v.tempId,
            meta: v.meta || null
          });
        });
      },
      update: function(h) {
        const v = h.detail || {};
        u.update(v.id, v.data, v.expected_version, v.url, v.idempotencyKey).then(function(m) {
          const p = pr(m);
          q(u.dom, "ashlar-api-connector:updated", {
            record: p.record,
            id: v.id,
            message: p.message,
            meta: v.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "update",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            id: v.id,
            conflictData: m.status === 409 ? m.data : null,
            meta: v.meta || null
          });
        });
      },
      delete: function(h) {
        const v = h.detail || {};
        u.delete(v.id, v.url, v.idempotencyKey).then(function(m) {
          const p = m && m.message ? m.message : null;
          q(u.dom, "ashlar-api-connector:deleted", {
            response: m,
            id: v.id,
            message: p,
            meta: v.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            id: v.id,
            meta: v.meta || null
          });
        });
      },
      bulkDelete: function(h) {
        const v = h.detail || {};
        u.bulkDelete(v.ids, v.url, v.idempotencyKey).then(function(m) {
          const p = m && m.message ? m.message : null;
          q(u.dom, "ashlar-api-connector:bulk-deleted", {
            response: m,
            ids: v.ids,
            message: p,
            meta: v.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            ids: v.ids,
            meta: v.meta || null
          });
        });
      }
    }, u.dom.addEventListener("ashlar-api-connector:request-sync", u._handlers.sync), u.dom.addEventListener("ashlar-api-connector:request-query", u._handlers.query), u.dom.addEventListener("ashlar-api-connector:request-cancel", u._handlers.cancel), u.dom.addEventListener("ashlar-api-connector:request-create", u._handlers.create), u.dom.addEventListener("ashlar-api-connector:request-update", u._handlers.update), u.dom.addEventListener("ashlar-api-connector:request-delete", u._handlers.delete), u.dom.addEventListener("ashlar-api-connector:request-bulk-delete", u._handlers.bulkDelete);
  }
  f.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const u = this;
    u._inflight && (u._inflight.forEach(function(h) {
      h.abort();
    }), u._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(h) {
      h && clearTimeout(h);
    }), this._queryTimers.clear()), this._handlers && (u.dom.removeEventListener("ashlar-api-connector:request-sync", u._handlers.sync), u.dom.removeEventListener("ashlar-api-connector:request-query", u._handlers.query), u.dom.removeEventListener("ashlar-api-connector:request-cancel", u._handlers.cancel), u.dom.removeEventListener("ashlar-api-connector:request-create", u._handlers.create), u.dom.removeEventListener("ashlar-api-connector:request-update", u._handlers.update), u.dom.removeEventListener("ashlar-api-connector:request-delete", u._handlers.delete), u.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", u._handlers.bulkDelete), u._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, f, "ashlar-api-connector", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(h) {
    const v = h[e];
    v && v.refreshConfig();
  }
  const c = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: Q, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: Q, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: Q, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, d = Y(c);
  function i(h) {
    const v = h && h.content !== void 0 ? h.content : h, m = h && h.message ? h.message : null;
    return { content: v, message: m };
  }
  function o(h) {
    return this.dom = h, X(this, h, d), h[e] = this, h[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, u(this), this;
  }
  o.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin";
    const v = h.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = Ar(v, "ashlar-couchdb-connector"), this.auth && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), v.toLowerCase().includes("authorization") && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(h, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(h, v, m) {
    const p = Object.assign({}, Yt(h.headers, h.auth), m || {});
    return v && (p["Idempotency-Key"] = v), p;
  }
  o.prototype.fetchDelta = function(h) {
    const v = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const m = this._deltaController.signal, p = ["include_docs=true", "feed=normal"];
    h && p.push("since=" + encodeURIComponent(h));
    const A = Tt(v.url, v.db, "_changes") + "?" + p.join("&");
    return window.fetch(A, { method: "GET", headers: Yt(v.headers, v.auth), credentials: v.credentials, signal: m }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const C = S.results || [];
      return {
        data: C.filter((R) => !R.deleted && R.doc).map((R) => Object.assign({}, R.doc, { id: R.doc._id })),
        deleted: C.filter((R) => R.deleted).map((R) => R.id),
        synced_at: S.last_seq || h || ""
      };
    }).finally(() => {
      v._deltaController && v._deltaController.signal === m && (v._deltaController = null);
    });
  };
  function r(h, v, m) {
    const p = Object.assign({ _id: v.id }, v);
    return p._id || delete p._id, window.fetch(Tt(h.url, h.db), {
      method: "POST",
      headers: s(h, m),
      credentials: h.credentials,
      body: JSON.stringify(p)
    }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const S = i(A), C = S.content;
      return { record: Object.assign({}, p, { id: C.id, _id: C.id, _rev: C.rev }), message: S.message };
    });
  }
  o.prototype.create = function(h, v) {
    return r(this, h, v).then((m) => m.record);
  };
  function l(h, v, m, p) {
    const A = Object.assign({ id: String(v), _id: String(v) }, m), S = A._rev || A.rev;
    return (S ? Promise.resolve(S) : window.fetch(Tt(h.url, h.db, null, v), { method: "GET", headers: Yt(h.headers, h.auth), credentials: h.credentials }).then((R) => {
      if (!R.ok) throw new Error("Could not retrieve document for revision mapping");
      return R.json().then((y) => y._rev);
    })).then((R) => {
      const y = Object.assign({}, A, { _rev: R });
      delete y.rev;
      const _ = s(h, p, { "If-Match": R });
      return window.fetch(Tt(h.url, h.db, null, v), {
        method: "PUT",
        headers: _,
        credentials: h.credentials,
        body: JSON.stringify(y)
      }).then((E) => {
        if (E.ok) return E.json().then((w) => {
          const b = i(w);
          return { record: Object.assign({}, y, { _rev: b.content.rev }), message: b.message };
        });
        if (E.status === 409) return E.json().then((w) => {
          const b = new Error("Conflict");
          throw b.status = 409, b.data = w, b;
        });
        throw new Error("HTTP " + E.status + ": " + E.statusText);
      });
    });
  }
  o.prototype.update = function(h, v, m) {
    return l(this, h, v, m).then((p) => p.record);
  };
  function f(h, v, m, p) {
    return (m ? Promise.resolve(m) : window.fetch(Tt(h.url, h.db, null, v), { method: "GET", headers: Yt(h.headers, h.auth), credentials: h.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((C) => C._rev);
    })).then((S) => {
      const C = Tt(h.url, h.db, null, v) + "?rev=" + encodeURIComponent(S);
      return window.fetch(C, { method: "DELETE", headers: s(h, p), credentials: h.credentials }).then((R) => {
        if (!R.ok) throw new Error("HTTP " + R.status + ": " + R.statusText);
        return R.json();
      }).then((R) => {
        const y = i(R);
        return { response: y.content, message: y.message };
      });
    });
  }
  o.prototype.delete = function(h, v, m) {
    return f(this, h, v, m).then((p) => p.response);
  };
  function g(h, v, m) {
    return !v || v.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Tt(h.url, h.db, "_all_docs"), {
      method: "POST",
      headers: Yt(h.headers, h.auth),
      credentials: h.credentials,
      body: JSON.stringify({ keys: v })
    }).then((p) => {
      if (!p.ok) throw new Error("HTTP " + p.status + ": " + p.statusText);
      return p.json();
    }).then((p) => {
      const S = (p.rows || []).filter((C) => !C.error && C.value && C.value.rev).map((C) => ({ _id: C.id, _rev: C.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Tt(h.url, h.db, "_bulk_docs"), {
        method: "POST",
        headers: s(h, m),
        credentials: h.credentials,
        body: JSON.stringify({ docs: S })
      }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const R = i(C);
        return { response: { ok: !0, results: R.content, deletedCount: S.length }, message: R.message };
      });
    });
  }
  o.prototype.bulkDelete = function(h, v) {
    return g(this, h, v).then((m) => m.response);
  };
  function u(h) {
    h._handlers = {
      sync: function(v) {
        const m = v.detail || {};
        h.fetchDelta(m.since).then(function(p) {
          q(h.dom, "ashlar-couchdb-connector:fetched", { data: p, since: m.since, meta: m.meta || null });
        }).catch(function(p) {
          p && p.name === "AbortError" || q(h.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: p.message,
            status: p.status || 0,
            since: m.since,
            meta: m.meta || null
          });
        });
      },
      create: function(v) {
        const m = v.detail || {};
        r(h, m.data, m.idempotencyKey).then(function(p) {
          q(h.dom, "ashlar-couchdb-connector:created", { record: p.record, tempId: m.tempId, message: p.message, meta: m.meta || null });
        }).catch(function(p) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: p.message,
            status: p.status || 0,
            tempId: m.tempId,
            meta: m.meta || null
          });
        });
      },
      update: function(v) {
        const m = v.detail || {}, p = Object.assign({}, m.data);
        m.expected_version !== void 0 && (p._rev = m.expected_version), l(h, m.id, p, m.idempotencyKey).then(function(A) {
          q(h.dom, "ashlar-couchdb-connector:updated", { record: A.record, id: m.id, message: A.message, meta: m.meta || null });
        }).catch(function(A) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: A.message,
            status: A.status || 0,
            id: m.id,
            data: A.status === 409 ? A.data : null,
            conflictData: A.status === 409 ? A.data : null,
            meta: m.meta || null
          });
        });
      },
      delete: function(v) {
        const m = v.detail || {};
        f(h, m.id, m.rev, m.idempotencyKey).then(function(p) {
          q(h.dom, "ashlar-couchdb-connector:deleted", { response: p.response, id: m.id, message: p.message, meta: m.meta || null });
        }).catch(function(p) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: p.message,
            status: p.status || 0,
            id: m.id,
            meta: m.meta || null
          });
        });
      },
      bulkDelete: function(v) {
        const m = v.detail || {};
        g(h, m.ids, m.idempotencyKey).then(function(p) {
          q(h.dom, "ashlar-couchdb-connector:bulk-deleted", { response: p.response, ids: m.ids, message: p.message, meta: m.meta || null });
        }).catch(function(p) {
          q(h.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: p.message,
            status: p.status || 0,
            ids: m.ids,
            meta: m.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ashlar-couchdb-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ashlar-couchdb-connector:request-create", h._handlers.create), h.dom.addEventListener("ashlar-couchdb-connector:request-update", h._handlers.update), h.dom.addEventListener("ashlar-couchdb-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._deltaController && (h._deltaController.abort(), h._deltaController = null), h._handlers && (h.dom.removeEventListener("ashlar-couchdb-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ashlar-couchdb-connector:request-create", h._handlers.create), h.dom.removeEventListener("ashlar-couchdb-connector:request-update", h._handlers.update), h.dom.removeEventListener("ashlar-couchdb-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, o, "ashlar-couchdb-connector", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, c = 3e4;
  function d(g) {
    const u = g[e];
    u && (u.command === "connect" ? u._open() : u._disconnect());
  }
  function i(g) {
    const u = g[e];
    !u || u.command !== "connect" || (u._drop("url-changed"), u._open());
  }
  const o = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: d, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: Q, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = Y(o), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function l(g, u) {
    return g === "sync" ? { since: u.since } : g === "query" ? { query: u.query || {} } : g === "create" ? { data: u.data, idempotencyKey: u.idempotencyKey } : g === "update" ? { id: u.id, data: u.data, expected_version: u.expected_version, idempotencyKey: u.idempotencyKey } : g === "delete" ? { id: u.id, idempotencyKey: u.idempotencyKey } : { ids: u.ids, idempotencyKey: u.idempotencyKey };
  }
  function f(g) {
    this.dom = g, X(this, g, s), g[e] = this, g[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const u = this;
    this._onRequest = function(h) {
      u._request(r[h.type], h.detail || {});
    };
    for (const h in r) g.addEventListener(h, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  f.prototype._open = function() {
    if (this._socket || this._timer) return;
    const g = this, u = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ashlar-websocket-connector:connecting", { url: u, attempt: this._attempt });
    let h;
    try {
      h = new WebSocket(u);
    } catch (v) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, v.message), this._held = [], q(this.dom, "ashlar-websocket-connector:disconnected", { url: u, code: 0, reason: v.message, willReconnect: !1 });
      return;
    }
    this._socket = h, h.onopen = function() {
      g._status = "connected", g._attempt = 0, q(g.dom, "ashlar-websocket-connector:connected", { url: u });
      const v = g._held;
      g._held = [];
      for (let m = 0; m < v.length; m++) g._send(v[m]);
    }, h.onmessage = function(v) {
      g._receive(v.data);
    }, h.onclose = function(v) {
      g._socket = null, g._status = "disconnected", g._failPending("connection closed");
      const m = g.command === "connect";
      q(g.dom, "ashlar-websocket-connector:disconnected", { url: u, code: v.code, reason: v.reason, willReconnect: m }), m && g._scheduleReconnect();
    };
  }, f.prototype._scheduleReconnect = function() {
    const g = this, u = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), c);
    this._timer = setTimeout(function() {
      g._timer = null, g._open();
    }, u);
  }, f.prototype._drop = function(g) {
    const u = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, g), this._socket = null), u && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: g, willReconnect: !1 }));
  }, f.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, f.prototype._request = function(g, u) {
    const h = { ref: String(++this._seq), type: g, detail: u };
    this._status === "connected" ? this._send(h) : this.command === "connect" ? this._held.push(h) : this._fail(h, 0, "disconnected", null);
  }, f.prototype._send = function(g) {
    this._pending.set(g.ref, g), this._socket.send(JSON.stringify(Object.assign({ ref: g.ref, type: g.type }, l(g.type, g.detail))));
  }, f.prototype._receive = function(g) {
    let u;
    try {
      u = JSON.parse(g);
    } catch {
      j("[ashlar-websocket-connector] Ignored a frame that is not JSON:", g);
      return;
    }
    if (u.ref !== void 0) {
      const h = this._pending.get(String(u.ref));
      if (!h) return;
      this._pending.delete(h.ref), u.ok ? this._resolve(h, u.content, u.message || null) : this._fail(h, u.status || 0, u.error, u.data);
      return;
    }
    u.type === "changes" && q(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: u.data || [], deleted: u.deleted || [], synced_at: u.synced_at },
      since: null,
      meta: null
    });
  }, f.prototype._resolve = function(g, u, h) {
    const v = g.detail, m = v.meta || null, p = this.dom;
    if (g.type === "sync")
      q(p, "ashlar-websocket-connector:fetched", { data: u, since: v.since, meta: m });
    else if (g.type === "query") {
      const A = v.query || {}, S = u || {};
      q(p, "ashlar-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: A.offset,
        queryGen: A.queryGen,
        meta: m
      });
    } else g.type === "create" ? q(p, "ashlar-websocket-connector:created", { record: u, tempId: v.tempId, message: h, meta: m }) : g.type === "update" ? q(p, "ashlar-websocket-connector:updated", { record: u, id: v.id, message: h, meta: m }) : g.type === "delete" ? q(p, "ashlar-websocket-connector:deleted", { response: u, id: v.id, message: h, meta: m }) : q(p, "ashlar-websocket-connector:bulk-deleted", { response: u, ids: v.ids, message: h, meta: m });
  }, f.prototype._fail = function(g, u, h, v) {
    const m = g.detail;
    q(this.dom, "ashlar-websocket-connector:error", {
      action: g.type,
      error: h,
      status: u,
      data: v || null,
      conflictData: u === 409 && v || null,
      since: m.since,
      id: m.id,
      ids: m.ids,
      tempId: m.tempId,
      meta: m.meta || null
    });
  }, f.prototype._failAll = function(g, u) {
    for (let h = 0; h < g.length; h++) this._fail(g[h], 0, u, null);
  }, f.prototype._failPending = function(g) {
    const u = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(u, g);
  }, f.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const g in r) this.dom.removeEventListener(g, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, z(t, e, f, "ashlar-websocket-connector", {
    attributes: o
  });
})();
function Is(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function Ds(t, e) {
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function Os(t, e) {
  const n = t || {}, a = e || {}, c = n.filters && typeof n.filters == "object" ? n.filters : {}, d = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, c, d),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class Ms {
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
    const c = this._pending.get(a);
    return c ? (this._pending.delete(a), n ? c.reject(e.error || new Error("Store mutation failed")) : c.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = "data-ashlar-data-coordinator-search", c = "data-ashlar-data-coordinator-filters", d = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", o = {
    "data-ashlar-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ashlar-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ashlar-data-coordinator-mapper": { type: "string", effect: v, description: "Name of the registered data mapper transform" },
    "data-ashlar-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: v, description: "Active search query term" },
    "data-ashlar-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: v, description: "Active encoded filter parameters" },
    "data-ashlar-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: v, description: "Sort field name" },
    "data-ashlar-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: v, description: "Sort direction" },
    "data-ashlar-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ashlar-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, s = Y(o), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function l(p) {
    const A = p.getAttribute("data-ashlar-data-coordinator-connector");
    if (A) return p.querySelector(A) || document.querySelector(A) || document.getElementById(A);
    const S = p.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (S) return S;
    for (const C of p.querySelectorAll("*")) {
      if (C.ashlarConnector) return C;
      for (const R of C.attributes) if (R.name.startsWith("data-ashlar-") && R.name.endsWith("-connector")) return C;
    }
    return null;
  }
  function f(p) {
    var S;
    if (!p) return "ashlar-connector";
    if ((S = p.ashlarConnector) != null && S.namespace) return p.ashlarConnector.namespace;
    const A = p.getAttribute("data-ashlar-connector");
    if (A && A !== "true") return A.startsWith("ashlar-") ? A : "ashlar-" + A + (A.endsWith("-connector") ? "" : "-connector");
    for (const C of p.attributes) if (C.name.startsWith("data-ashlar-") && C.name.endsWith("-connector")) return C.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function g(p) {
    const A = this;
    return this.dom = p, X(this, p, s), this._name || j("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", p), p[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new Ms(), this._delivering = !1, this._queueQueryRefresh = Mt(() => {
      A._destroyed || A._refreshAll(null, !0);
    }), this.refreshMapper(), u(this), this._checkInitialSync(), this;
  }
  g.prototype._noAutosync = function(p) {
    var A;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((A = p.storeEl) != null && A.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, g.prototype._isStale = function(p) {
    var S, C;
    const A = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((S = p.storeEl) == null ? void 0 : S.getAttribute("data-ashlar-data-store-stale"));
    return A === "never" || A === "-1" ? !1 : !((C = p.store) != null && C.lastSyncedAt) || Date.now() / 1e3 - p.store.lastSyncedAt > (parseInt(A, 10) || 300);
  }, g.prototype._checkInitialSync = function() {
    const p = this, A = this.findChildren();
    A.store && Promise.resolve(A.store.ready).then(() => {
      if (p._destroyed) return;
      const S = p.findChildren();
      S.store && S.connector && !p._noAutosync(S) && !S.store.isSyncing && (!S.store.hasCache || p._isStale(S)) && q(S.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((S) => p._reportError("store-initialize", S, null));
  }, g.prototype.refreshMapper = function() {
    var S, C;
    const p = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, A = p && ((C = (S = window.Ashlar) == null ? void 0 : S.getDataMapper) == null ? void 0 : C.call(S, p)) || null;
    this.mapper = { ingress: (A == null ? void 0 : A.ingress) || ((R) => R), egress: (A == null ? void 0 : A.egress) || ((R) => R) };
  }, g.prototype.findChildren = function() {
    const p = this.dom.querySelector("[data-ashlar-data-store]"), A = l(this.dom), S = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: p, connectorEl: A, queueEl: S, store: (p == null ? void 0 : p.ashlarDataStore) || null, connector: (A == null ? void 0 : A.ashlarConnector) || (A == null ? void 0 : A.ashlarApiConnector) || (A == null ? void 0 : A.ashlarCouchDbConnector) || (A == null ? void 0 : A.ashlarWebsocketConnector) || null, queue: (S == null ? void 0 : S.ashlarApiQueue) || null };
  }, g.prototype._fanOutRemote = function(p, A, S, C) {
    this._destroyed || (this.refreshMapper(), p.queue ? q(p.queueEl, "ashlar-api-queue:request-enqueue", S) : p.connector && q(p.connectorEl, f(p.connectorEl) + ":request-" + A, C));
  }, g.prototype._fanOutCreate = function(p, A, S) {
    const C = "_temp_" + ht(), R = this.mapper.egress(A);
    p.storeEl && q(p.storeEl, "ashlar-data-store:request-create", { tempId: C, data: R }), this._fanOutRemote(p, "create", { chainKey: C, op: "create", targetId: null, payload: R, expectedVersion: null, meta: { tempId: C, action: S } }, { data: R, url: S, meta: { entryId: ht(), queued: !1, op: "create", tempId: C } });
  }, g.prototype._fanOutUpdate = function(p, A, S, C, R) {
    const y = this, _ = (E) => {
      if (y._destroyed) return;
      const w = y.mapper.egress(S);
      p.storeEl && q(p.storeEl, "ashlar-data-store:request-update", { id: A, data: w }), y._fanOutRemote(p, "update", { chainKey: A, op: "update", targetId: A, payload: w, expectedVersion: C, meta: { id: A, action: R, snapshot: E } }, { id: A, data: w, expected_version: C, url: R, meta: { entryId: ht(), queued: !1, op: "update", id: A, snapshot: E } });
    };
    p.store && typeof p.store.getById == "function" ? p.store.getById(A).then((E) => _(E ? Object.assign({}, E) : null)).catch(() => _(null)) : _(null);
  }, g.prototype._fanOutDelete = function(p, A) {
    const S = this, C = (R) => {
      S._destroyed || (p.storeEl && q(p.storeEl, "ashlar-data-store:request-delete", { id: A }), S._fanOutRemote(p, "delete", { chainKey: A, op: "delete", targetId: A, payload: null, expectedVersion: null, meta: { id: A, snapshot: R } }, { id: A, meta: { entryId: ht(), queued: !1, op: "delete", id: A, snapshot: R } }));
    };
    p.store && typeof p.store.getById == "function" ? p.store.getById(A).then((R) => C(R ? Object.assign({}, R) : null)).catch(() => C(null)) : C(null);
  }, g.prototype._fanOutBulkDelete = function(p, A) {
    const S = A.join(",");
    p.storeEl && q(p.storeEl, "ashlar-data-store:request-bulk-delete", { ids: A }), this._fanOutRemote(p, "bulk-delete", { chainKey: S, op: "bulk-delete", targetId: null, payload: { ids: A }, expectedVersion: null, meta: { bulkKey: S, ids: A } }, { ids: A, meta: { entryId: ht(), queued: !1, op: "bulk-delete", bulkKey: S } });
  }, g.prototype._requestStoreMutation = function(p, A, S) {
    if (!p.storeEl) return Promise.reject(new Error("Store element not found"));
    const C = ht(), R = this._mutationReceipts.wait(C);
    return q(p.storeEl, "ashlar-data-store:request-" + A, Object.assign({}, S, { requestId: C })), R;
  }, g.prototype._reportError = function(p, A, S) {
    this._destroyed || q(this.dom, "ashlar-data-coordinator:error", { operation: p, error: A, meta: S || null });
  }, g.prototype._owns = function(p) {
    var S;
    const A = this._name || ((S = this.findChildren().storeEl) == null ? void 0 : S.id);
    return !!p && p === A;
  }, g.prototype._currentQuery = function() {
    const p = this.dom.getAttribute(d), A = this.dom.getAttribute(i), S = new URLSearchParams(this.dom.getAttribute(c) || ""), C = {};
    for (const R of new Set(S.keys())) C[R] = S.getAll(R);
    return { search: this.dom.getAttribute(a) || "", filters: C, sort: p && A ? { field: p, direction: A } : null };
  }, g.prototype._refreshAll = function(p, A) {
    for (const [S, C, R] of r)
      for (const y of this.dom.ownerDocument.querySelectorAll(S))
        if (this._owns(y.getAttribute(C))) {
          if ((R === "table" || R === "list") && y.hasAttribute(R === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            q(y, "ashlar-" + R + (A ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(y, R, null, p);
        }
  }, g.prototype._deliverWrites = function() {
    var A;
    if (this._delivering) return;
    this._delivering = !0;
    const p = this;
    Promise.resolve((A = this.findChildren().store) == null ? void 0 : A.settled).then(() => {
      p._delivering = !1, p._destroyed || p._refreshAll(null, !1);
    });
  }, g.prototype._currentRead = function(p) {
    if (this._destroyed || !p.targetEl) return !1;
    const A = this._boundQueries.get(p.targetEl);
    return A && !this._owns(p.targetEl.getAttribute(A.attr)) ? !1 : p.requestId != null ? (A == null ? void 0 : A.requestId) === p.requestId : p.queryGen == null || (A == null ? void 0 : A.queryGen) == null || A.queryGen === p.queryGen;
  }, g.prototype._deliverRows = function(p, A, S, C) {
    const { targetEl: R, kind: y, offset: _, queryGen: E } = p;
    if (this._currentRead(p) && (_ == null && q(R, "ashlar-" + y + ":set-loading", { loading: !1, queryGen: E }), this._currentRead(p))) {
      const w = { data: A, total: S, filtered: C, offset: _, queryGen: E };
      (y === "list" || y === "table") && typeof p.search == "string" && (w.search = p.search), q(R, "ashlar-" + y + ":set-data", w);
    }
  }, g.prototype._serveElement = function(p, A, S, C) {
    const R = this.findChildren(), y = R.store, _ = this._boundQueries.get(p), E = S || _ || {}, w = S ? S.queryGen : void 0, T = E.offset != null && (_ == null ? void 0 : _.offset) != null && w === _.queryGen ? _.requestId : ht(), L = r.find(([, , F]) => F === A)[1];
    this._boundQueries.set(p, { ...E, queryGen: w, attr: L, requestId: T });
    const k = Os(E, this._currentQuery()), x = { targetEl: p, kind: A, offset: E.offset, limit: E.limit, queryGen: w, requestId: T };
    (A === "list" || A === "table") && (x.search = k.search);
    const D = () => this._currentRead(x), O = this;
    return Promise.resolve(y == null ? void 0 : y.ready).then(() => {
      if (!D()) return;
      const F = Ds(y, R.connector);
      if (A === "table" || A === "list" || A === "chart") {
        if (F === "remote") {
          q(p, "ashlar-" + A + ":set-loading", { loading: !0, queryGen: x.queryGen }), D() && q(R.connectorEl, f(R.connectorEl) + ":request-query", { query: k, meta: x });
          return;
        }
        return F !== "store" ? q(p, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: x.queryGen }) : y.getAll(k).then((P) => O._deliverRows(x, P.data, (C == null ? void 0 : C.total) ?? P.total, (C == null ? void 0 : C.filtered) ?? P.filtered));
      }
      if (A === "options") {
        if (F === "remote") return q(R.connectorEl, f(R.connectorEl) + ":request-query", { query: {}, meta: x });
        if (F === "store") return y.getAll({}).then((P) => D() && q(p, "ashlar-options:set-data", { data: P.data }));
      }
      if (A === "stat") {
        let P = S == null ? void 0 : S.filters;
        if (!P) {
          const H = p.getAttribute("data-ashlar-stat-filter");
          if (H != null && H.includes(":")) {
            const U = H.split(":");
            P = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (F === "remote") return q(R.connectorEl, f(R.connectorEl) + ":request-query", { query: { filters: P }, meta: x });
        if (F === "store") return y.count(P).then((H) => D() && q(p, "ashlar-stat:set-count", { count: H }));
      }
    }).catch((F) => {
      D() && (h(x), O._reportError(A + "-query", F, { targetEl: p, kind: A }));
    });
  };
  function u(p) {
    const A = p._unsubs = [], S = (k, x, D) => {
      k.addEventListener(x, D), A.push(() => k.removeEventListener(x, D));
    };
    S(p.dom, "ashlar-data-store:request-remote-sync", (k) => {
      var D;
      p.refreshMapper();
      const x = p.findChildren();
      x.store && x.connector && q(x.connectorEl, f(x.connectorEl) + ":request-sync", { since: (D = k.detail) == null ? void 0 : D.since, meta: { op: "sync" } });
    });
    const C = (k) => typeof k == "string" || Number.isFinite(k), R = (k) => k && typeof k == "object" && !Array.isArray(k);
    S(p.dom, "ashlar-data-coordinator:request-create", ({ detail: k }) => {
      R(k == null ? void 0 : k.data) && p._fanOutCreate(p.findChildren(), k.data, k.action);
    }), S(p.dom, "ashlar-data-coordinator:request-update", ({ detail: k }) => {
      C(k == null ? void 0 : k.id) && R(k.data) && p._fanOutUpdate(p.findChildren(), k.id, k.data, k.expected_version, k.action);
    }), S(p.dom, "ashlar-data-coordinator:request-delete", ({ detail: k }) => {
      C(k == null ? void 0 : k.id) && p._fanOutDelete(p.findChildren(), k.id);
    }), S(p.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: k }) => {
      Array.isArray(k == null ? void 0 : k.ids) && k.ids.length && k.ids.every(C) && p._fanOutBulkDelete(p.findChildren(), k.ids);
    }), S(p.dom, "ashlar-api-queue:send", (k) => p._onQueueSend(k.detail || {})), S(p.dom, "ashlar-api-queue:failed", (k) => {
      var x;
      return p._reportError("queue-failed", ((x = k == null ? void 0 : k.detail) == null ? void 0 : x.error) || new Error("Queue failed"), (k == null ? void 0 : k.detail) || null);
    }), S(p.dom, "ashlar-data-store:initialized", (k) => {
      var D;
      const x = p.findChildren();
      x.store && !x.store.initializationError && x.connector && !p._noAutosync(x) && !x.store.isSyncing && (!((D = k.detail) != null && D.hasCache) || p._isStale(x)) && q(x.storeEl, "ashlar-data-store:request-force-sync");
    });
    const y = () => {
      const k = p.findChildren();
      k.store && !k.store.initializationError && k.connector && !p._noAutosync(k) && k.store.isInitialized && !k.store.isSyncing && q(k.storeEl, "ashlar-data-store:request-force-sync");
    };
    S(p.dom, "ashlar-websocket-connector:connected", y), S(document, "submit", (k) => p._onFormSubmit(k));
    const _ = (k, x, D) => {
      var O;
      p._owns(k.target.getAttribute(D)) && p._serveElement(k.target, x, x === "stat" ? { filters: ((O = k.detail) == null ? void 0 : O.filters) || null } : x === "options" ? null : Is(k.detail || {}), null);
    };
    S(document, "ashlar-table:request-data", (k) => _(k, "table", "data-ashlar-table-source")), S(document, "ashlar-list:request-data", (k) => _(k, "list", "data-ashlar-list-source")), S(document, "ashlar-chart:request-data", (k) => _(k, "chart", "data-ashlar-chart-source")), S(document, "ashlar-options:request-data", (k) => _(k, "options", "data-ashlar-options")), S(document, "ashlar-stat:request-count", (k) => _(k, "stat", "data-ashlar-stat"));
    const E = (k) => {
      p._mutationReceipts.resolve(k.detail), p._refreshAll(null, !1);
    }, w = (k) => {
      p._mutationReceipts.resolve(k.detail), p._deliverWrites();
    };
    S(p.dom, "ashlar-data-store:ready", E), S(p.dom, "ashlar-data-store:created", w), S(p.dom, "ashlar-data-store:updated", w), S(p.dom, "ashlar-data-store:deleted", w), S(p.dom, "ashlar-data-store:mutation-error", (k) => p._mutationReceipts.reject(k.detail)), S(p.dom, "ashlar-data-store:synced", (k) => {
      var x;
      (x = k.detail) != null && x.changed && p._refreshAll(k.detail.meta, !1);
    }), S(p.dom, "ashlar-search:change", (k) => {
      var D;
      k.preventDefault();
      const x = ((D = k.detail) == null ? void 0 : D.term) != null ? k.detail.term : "";
      x !== (p.dom.getAttribute(a) || "") && p.dom.setAttribute(a, x);
    }), S(p.dom, "ashlar-filter:change", (k) => {
      var U;
      k.preventDefault();
      const x = (U = k.detail) == null ? void 0 : U.key;
      if (!x) return;
      const D = (k.detail.values || []).slice(), O = p._currentQuery().filters, F = O[x];
      if (F ? F.length === D.length && F.every((K, V) => K === D[V]) : !D.length) return;
      D.length ? O[x] = D : delete O[x];
      const P = new URLSearchParams();
      Object.keys(O).forEach((K) => O[K].forEach((V) => P.append(K, V)));
      const H = P.toString();
      H ? p.dom.setAttribute(c, H) : p.dom.removeAttribute(c);
    }), S(p.dom, "ashlar-sort:change", (k) => {
      var P, H;
      k.preventDefault();
      const x = (P = k.detail) == null ? void 0 : P.field, D = (H = k.detail) == null ? void 0 : H.direction, O = x && D && D !== "none" ? { field: x, direction: D } : null, F = p._currentQuery().sort;
      !F && !O || F && O && F.field === O.field && F.direction === O.direction || (O ? (p.dom.setAttribute(d, O.field), p.dom.setAttribute(i, O.direction)) : (p.dom.removeAttribute(d), p.dom.removeAttribute(i)));
    });
    const b = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), T = p.findChildren().connectorEl;
    if (T) {
      const k = f(T);
      b.add(k), S(p.dom, k + ":connected", y);
    }
    const L = () => {
      const k = p.findChildren().store;
      (!k || k.initializationError) && p._refreshAll(null, !1);
    };
    b.forEach((k) => {
      S(p.dom, k + ":fetched", (x) => p._reconcileServerFetch(x.detail).catch((D) => {
        var F;
        const O = (F = x.detail) == null ? void 0 : F.meta;
        if (O != null && O.kind) {
          if (!p._currentRead(O)) return;
          h(O);
        }
        p._reportError("connector-fetch", D, O);
      })), S(p.dom, k + ":created", (x) => p._reconcileServerMutation("create", x.detail)), S(p.dom, k + ":updated", (x) => p._reconcileServerMutation("update", x.detail)), S(p.dom, k + ":deleted", (x) => p._reconcileServerMutation("ack", x.detail)), S(p.dom, k + ":bulk-deleted", (x) => p._reconcileServerMutation("ack", x.detail)), S(p.dom, k + ":created", L), S(p.dom, k + ":updated", L), S(p.dom, k + ":deleted", L), S(p.dom, k + ":bulk-deleted", L), S(p.dom, k + ":error", (x) => p._reconcileServerMutation("error", x.detail));
    });
  }
  g.prototype._onQueueSend = function(p) {
    this.refreshMapper();
    const A = this.findChildren();
    if (!A.connector || !A.queue) return;
    const S = p.meta || {}, C = f(A.connectorEl), R = p.idempotencyKey || p.entryId, y = {
      create: () => q(A.connectorEl, C + ":request-create", { data: p.payload, url: S.action || null, idempotencyKey: R, meta: { entryId: p.entryId, queued: !0, op: "create", tempId: S.tempId } }),
      update: () => q(A.connectorEl, C + ":request-update", { id: p.targetId, data: p.payload, expected_version: p.expectedVersion, url: S.action || null, idempotencyKey: R, meta: { entryId: p.entryId, queued: !0, op: "update", id: p.targetId } }),
      delete: () => q(A.connectorEl, C + ":request-delete", { id: p.targetId, idempotencyKey: R, meta: { entryId: p.entryId, queued: !0, op: "delete", id: p.targetId } }),
      "bulk-delete": () => {
        var _;
        return q(A.connectorEl, C + ":request-bulk-delete", { ids: ((_ = p.payload) == null ? void 0 : _.ids) || [], idempotencyKey: R, meta: { entryId: p.entryId, queued: !0, op: "bulk-delete", bulkKey: S.bulkKey } });
      }
    };
    y[p.op] && y[p.op]();
  }, g.prototype._onFormSubmit = function(p) {
    const A = p.target;
    if (p.defaultPrevented) return;
    const S = A.hasAttribute(n) ? A.getAttribute(n) : null;
    if (S === null || (S ? !this._owns(S) : A.closest("[" + t + "]") !== this.dom)) return;
    const C = wr(A);
    if (C !== "POST" && C !== "PUT" && C !== "PATCH") return;
    p.preventDefault();
    const R = vn(A);
    delete R._method, delete R._token;
    const y = R.id, _ = R.expected_version, E = A.getAttribute("action") || "", w = this.findChildren();
    delete R.id, delete R.expected_version, C === "POST" ? this._fanOutCreate(w, R, E) : this._fanOutUpdate(w, y, R, _, E);
  };
  function h({ targetEl: p, kind: A, offset: S, queryGen: C }) {
    A !== "table" && A !== "list" && A !== "chart" || (S != null && q(p, "ashlar-" + A + ":page-failed", { offset: S, queryGen: C }), q(p, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: C }));
  }
  g.prototype._reconcileServerFetch = async function(p) {
    if (!p) return;
    const A = p.meta || {}, S = this.findChildren(), C = p.data;
    if (A.kind && !this._currentRead(A)) return;
    this.refreshMapper();
    const R = Array.isArray(C) ? C : (C == null ? void 0 : C.data) || [];
    if (!Array.isArray(R)) return;
    const y = Array.isArray(C == null ? void 0 : C.deleted) ? C.deleted : [], _ = Array.isArray(C) ? Math.floor(Date.now() / 1e3) : (C == null ? void 0 : C.synced_at) ?? (C == null ? void 0 : C.since) ?? Math.floor(Date.now() / 1e3), E = R.map((x) => this.mapper.ingress(x)), w = !S.store || S.store.initializationError;
    if (w && !A.kind) return;
    if (!A.kind) return q(S.storeEl, "ashlar-data-store:request-apply-sync", {
      records: E,
      deletedIds: y,
      syncedAt: _,
      meta: { total: p.total, filtered: p.filtered }
    });
    const { targetEl: b, kind: T } = A;
    let L = E;
    w || q(S.storeEl, "ashlar-data-store:request-apply-query", {
      records: E,
      meta: { total: p.total },
      respondWith: (x) => {
        L = x;
      }
    });
    const k = await L;
    if (this._currentRead(A))
      if (T === "table" || T === "list" || T === "chart")
        this._deliverRows({ ...A, offset: p.offset ?? A.offset }, k, p.total ?? k.length, p.filtered ?? k.length);
      else if (T === "options") {
        const x = w ? k : (await S.store.getAll({})).data;
        this._currentRead(A) && q(b, "ashlar-options:set-data", { data: x });
      } else T === "stat" && q(b, "ashlar-stat:set-count", { count: p.filtered ?? p.total ?? E.length });
  }, g.prototype._reconcileServerMutation = function(p, A) {
    var R;
    if (!A) return;
    const S = this.findChildren(), C = A.meta || {};
    if (p === "create") {
      if (!A.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), C);
      const y = this.mapper.ingress(A.record);
      (S.storeEl ? this._requestStoreMutation(S, "update", { id: C.tempId, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:resolve-create", { entryId: C.entryId, oldKey: C.tempId, newId: y.id });
      }).catch((_) => this._reportError("create-reconcile", _, C));
    } else if (p === "update") {
      const y = A.record ? this.mapper.ingress(A.record) : null;
      (S.storeEl && y ? this._requestStoreMutation(S, "update", { id: C.id, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
      }).catch((_) => this._reportError("update-reconcile", _, C));
    } else if (p === "ack")
      C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
    else if (p === "error") {
      const y = A.status || ((R = A.error) == null ? void 0 : R.status) || 0;
      if (C.kind)
        return this._currentRead(C) ? (h(C), this._reportError("connector-error", A.error || A, C)) : void 0;
      C.queued && S.queue && q(S.queueEl, "ashlar-api-queue:nack", { entryId: C.entryId, reason: y === 401 || y === 419 ? "auth" : y === 0 || y >= 500 ? "retry" : "drop" }), S.storeEl && (q(S.storeEl, "ashlar-data-store:request-sync-failed", { error: A.error || A, status: y }), C.queued || (C.op === "update" && C.snapshot ? q(S.storeEl, "ashlar-data-store:request-update", { id: C.id, data: C.snapshot }) : C.op === "create" && C.tempId ? q(S.storeEl, "ashlar-data-store:request-delete", { id: C.tempId }) : C.op === "delete" && C.snapshot && q(S.storeEl, "ashlar-data-store:request-create", { tempId: C.id, data: C.snapshot }))), this._reportError("connector-error", A.error || A, C);
    }
  }, g.prototype.destroy = function() {
    var p;
    if (this.dom[e]) {
      for (this._destroyed = !0; (p = this._unsubs) != null && p.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function v(p, A) {
    const S = p[e];
    if (S) {
      if (A === "data-ashlar-data-coordinator-mapper") S.refreshMapper();
      else if (A === a || A === c || A === d || A === i) {
        if (A === a) {
          const C = p.getAttribute(a) || "";
          p.hasAttribute("data-ashlar-search") && p.getAttribute("data-ashlar-search") !== C && p.setAttribute("data-ashlar-search", C);
        }
        S._queueQueryRefresh();
      }
    }
  }
  const m = z(t, e, g, "ashlar-data-coordinator", {
    attributes: o
  });
  m.init = m;
})();
const Ns = "ashlar_api_queue", Fs = 2, et = "outbox", st = "_queue_meta";
function ct(t, e) {
  return t.error || new Error(e);
}
function zt(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function mr(t) {
  return "seq:" + t;
}
function ye(t) {
  return "paused:" + t;
}
function gr(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function Ps(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function Bs(t, e, n, a) {
  const c = /* @__PURE__ */ new Map(), d = [], i = [];
  for (const o of t || [])
    c.has(o.chainKey) || c.set(o.chainKey, []), c.get(o.chainKey).push(o);
  return c.forEach((o, s) => {
    o.sort((l, f) => l.seq - f.seq);
    const r = o[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > a) {
        i.push({ chainKey: s, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > a) {
        i.push({ chainKey: s, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = a + n, r.updatedAt = a, d.push(r);
    }
  }), { entries: d, wakeups: i };
}
function Us(t, e, n, a, c) {
  const d = [], i = [];
  for (const o of t || []) {
    if (o.entryId === e) {
      i.push(o.entryId);
      continue;
    }
    o.chainKey === n && (o.chainKey = a, o.targetId === n && (o.targetId = a), o.meta && o.meta.id === n && (o.meta.id = a), o.meta && typeof o.meta.action == "string" && (o.meta.action = Ps(o.meta.action, n, a)), o.updatedAt = c, d.push(o));
  }
  return { changed: d, deleted: i };
}
class Hs {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || Ns, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, Fs);
      a.onupgradeneeded = (c) => {
        const d = c.target.result;
        let i;
        d.objectStoreNames.contains(et) ? i = c.target.transaction.objectStore(et) : i = d.createObjectStore(et, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), d.objectStoreNames.contains(st) || d.createObjectStore(st, { keyPath: "key" });
      }, a.onerror = () => n(ct(a, "Queue database open failed")), a.onsuccess = (c) => {
        this._db = c.target.result, this._db.onversionchange = () => this.close(), e(this._db);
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
    return this.open().then((n) => n ? new Promise((a, c) => {
      const i = n.transaction(et, "readonly").objectStore(et).index("by_scope_seq").getAll(zt(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => c(ct(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((c, d) => {
      const i = a.transaction([st, et], "readwrite"), o = i.objectStore(st), s = i.objectStore(et), r = mr(e);
      let l = null;
      const f = (u) => {
        const h = u + 1;
        l = {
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
        }, o.put({ key: r, value: h }), s.put(l);
      }, g = o.get(r);
      g.onerror = () => d(ct(g, "Queue sequence read failed")), g.onsuccess = () => {
        const u = g.result;
        if (u && typeof u.value == "number") {
          f(u.value);
          return;
        }
        const h = s.index("by_scope_seq").getAll(zt(this.keyRange, e));
        h.onerror = () => d(ct(h, "Queue sequence migration failed")), h.onsuccess = () => {
          const v = (h.result || []).reduce((m, p) => Math.max(m, p.seq || 0), 0);
          f(v);
        };
      }, i.oncomplete = () => c(l), i.onerror = () => d(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => d(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((c) => c ? new Promise((d, i) => {
      const o = c.transaction(et, "readwrite"), s = o.objectStore(et), r = s.index("by_scope_seq").getAll(zt(this.keyRange, e)), l = this.now();
      let f = { entries: [], wakeups: [] };
      r.onerror = () => i(ct(r, "Queue claim read failed")), r.onsuccess = () => {
        f = Bs(r.result || [], n, a, l);
        for (const g of f.entries) s.put(g);
      }, o.oncomplete = () => d(f), o.onerror = () => i(o.error || new Error("Queue claim transaction failed")), o.onabort = () => i(o.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, c) => (c.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, c) {
    c = c || {};
    const d = c.maxAttempts || 8, i = c.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((o) => o ? new Promise((s, r) => {
      const l = o.transaction([et, st], "readwrite"), f = l.objectStore(et), g = l.objectStore(st), u = f.get(n);
      let h = null;
      u.onerror = () => r(ct(u, "Queue nack read failed")), u.onsuccess = () => {
        const v = u.result;
        if (!(!v || v.scope !== e)) {
          if (a === "drop") {
            f.delete(v.entryId), h = { status: "dropped", entry: v };
            return;
          }
          if (gr(v), v.updatedAt = this.now(), a === "auth") {
            v.status = "pending", f.put(v), g.put({ key: ye(e), value: "auth" }), h = { status: "auth", entry: v };
            return;
          }
          if (a === "retry") {
            if (v.attempts = (v.attempts || 0) + 1, v.attempts >= d) {
              v.status = "failed", v.nextAttemptAt = 0, f.put(v), h = { status: "failed", entry: v };
              return;
            }
            const m = i[Math.min(v.attempts - 1, i.length - 1)];
            v.status = "pending", v.nextAttemptAt = this.now() + m, f.put(v), h = { status: "retry", entry: v, delay: m };
          }
        }
      }, l.oncomplete = () => s(h), l.onerror = () => r(l.error || new Error("Queue nack transaction failed")), l.onabort = () => r(l.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, c) {
    return this._remapTransaction(e, n, a, c);
  }
  _remapTransaction(e, n, a, c) {
    return this.open().then((d) => d ? new Promise((i, o) => {
      const s = d.transaction(et, "readwrite"), r = s.objectStore(et), l = r.index("by_scope_seq").getAll(zt(this.keyRange, e));
      let f = { changed: [], deleted: [] };
      l.onerror = () => o(ct(l, "Queue remap read failed")), l.onsuccess = () => {
        f = Us(l.result || [], n, a, c, this.now());
        for (const g of f.deleted) r.delete(g);
        for (const g of f.changed) r.put(g);
      }, s.oncomplete = () => i(f.changed), s.onerror = () => o(s.error || new Error("Queue remap transaction failed")), s.onabort = () => o(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, c) => {
      const d = n.transaction(et, "readwrite"), i = d.objectStore(et), o = i.index("by_scope_seq").getAll(zt(this.keyRange, e));
      let s = 0;
      o.onerror = () => c(ct(o, "Queue failed-entry read failed")), o.onsuccess = () => {
        for (const r of o.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), gr(r), i.put(r), s++);
      }, d.oncomplete = () => a(s), d.onerror = () => c(d.error || new Error("Queue failed-entry reset failed")), d.onabort = () => c(d.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, c) => {
      const i = n.transaction(st, "readonly").objectStore(st).get(ye(e));
      i.onsuccess = () => {
        const o = i.result ? i.result.value : !1;
        a(o || !1);
      }, i.onerror = () => c(ct(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((c, d) => {
          const i = a.transaction(st, "readwrite"), o = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(st).put({ key: ye(e), value: o }), i.oncomplete = () => c(), i.onerror = () => d(i.error || new Error("Queue pause-state write failed")), i.onabort = () => d(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, c) => {
          const d = n.transaction([et, st], "readwrite"), o = d.objectStore(et).index("by_scope_seq").openCursor(zt(this.keyRange, e));
          o.onsuccess = (s) => {
            const r = s.target.result;
            r && (r.delete(), r.continue());
          }, o.onerror = () => c(ct(o, "Queue clear failed")), d.objectStore(st).delete(mr(e)), d.objectStore(st).delete(ye(e)), d.oncomplete = () => a(), d.onerror = () => c(d.error || new Error("Queue clear transaction failed")), d.onabort = () => c(d.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((c) => c ? new Promise((d, i) => {
      const o = c.transaction(et, "readwrite"), s = o.objectStore(et), r = s.get(n);
      let l = null;
      r.onerror = () => i(ct(r, "Queue entry read failed")), r.onsuccess = () => {
        const f = r.result;
        !f || f.scope !== e || (l = a(f, s));
      }, o.oncomplete = () => d(l), o.onerror = () => i(o.error || new Error("Queue entry transaction failed")), o.onabort = () => i(o.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, c = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(r) {
    const l = r[e];
    l && l._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: d, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, o = new Hs({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: ht
  });
  function s(r) {
    this.dom = r, r[e] = this;
    const l = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (l ? l.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = ht(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const f = this;
    return o.open().then((g) => g ? o.getPaused(f.scope) : (j("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((g) => {
      if (f._paused = !!g, f._paused) {
        const u = typeof g == "string" ? g : "auth";
        q(f.dom, "ashlar-api-queue:paused", { reason: u, restored: !0 });
      }
      return f._emitPendingCount();
    }).then(() => f._drain()).catch((g) => {
      console.error("[ashlar-api-queue] Initialization failed:", g), q(f.dom, "ashlar-api-queue:error", { operation: "initialize", error: g });
    }), this;
  }
  s.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, s.prototype._emitPendingCount = function() {
    const r = this;
    return o.allForScope(r.scope).then((l) => (q(r.dom, "ashlar-api-queue:pending-count", { count: l.length, scope: r.scope }), l.length === 0 && q(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), l));
  }, s.prototype._clearTimer = function(r) {
    const l = this._timers.get(r);
    l && (clearTimeout(l), this._timers.delete(r));
  }, s.prototype._scheduleTimer = function(r, l) {
    const f = Math.max(0, l), g = this._timers.get(r);
    g && clearTimeout(g);
    const u = this, h = setTimeout(() => {
      u._timers.delete(r), u._drain();
    }, f);
    this._timers.set(r, h);
  }, s.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = o.claimReady(r.scope, r._workerId, c).then((l) => {
      for (const f of l.wakeups)
        r._scheduleTimer(f.chainKey, f.at - Date.now());
      for (const f of l.entries)
        r._clearTimer(f.chainKey), q(r.dom, "ashlar-api-queue:send", {
          entryId: f.entryId,
          chainKey: f.chainKey,
          op: f.op,
          targetId: f.targetId,
          payload: f.payload,
          expectedVersion: f.expectedVersion,
          idempotencyKey: f.entryId,
          meta: f.meta
        });
    }).catch((l) => {
      console.error("[ashlar-api-queue] Drain failed:", l), q(r.dom, "ashlar-api-queue:error", { operation: "drain", error: l });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, s.prototype._onEnqueue = function(r) {
    const l = this;
    return o.enqueue(l.scope, r.detail || {}).then((f) => {
      if (f)
        return l._emitPendingCount().then((g) => (q(l.dom, "ashlar-api-queue:enqueued", {
          entryId: f.entryId,
          chainKey: f.chainKey,
          count: g.length
        }), l._drain()));
    }).catch((f) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "enqueue", error: f });
    });
  }, s.prototype._onAck = function(r) {
    const l = this, f = r.detail || {};
    return o.ack(l.scope, f.entryId).then(() => l._emitPendingCount()).then(() => l._drain()).catch((g) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "ack", entryId: f.entryId, error: g });
    });
  }, s.prototype._onNack = function(r) {
    const l = this, f = r.detail || {};
    return o.nack(l.scope, f.entryId, f.reason, {
      maxAttempts: a,
      backoff: n
    }).then((g) => {
      if (g)
        return g.status === "failed" ? q(l.dom, "ashlar-api-queue:failed", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey,
          attempts: g.entry.attempts
        }) : g.status === "retry" ? l._scheduleTimer(g.entry.chainKey, g.delay) : g.status === "auth" && (l._paused = !0, q(l.dom, "ashlar-api-queue:paused", { reason: "auth" }), q(l.dom, "ashlar-api-queue:auth-required", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey
        })), l._emitPendingCount().then(() => {
          if (g.status === "dropped") return l._drain();
        });
    }).catch((g) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "nack", entryId: f.entryId, error: g });
    });
  }, s.prototype._onRemap = function(r) {
    const l = this, f = r.detail || {};
    return o.remap(l.scope, f.oldKey, f.newId).catch((g) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "remap", error: g });
    });
  }, s.prototype._onResolveCreate = function(r) {
    const l = this, f = r.detail || {};
    return o.resolveCreate(l.scope, f.entryId, f.oldKey, f.newId).then(() => l._emitPendingCount()).then(() => l._drain()).catch((g) => {
      q(l.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: f.entryId,
        error: g
      });
    });
  }, s.prototype._onResume = function() {
    const r = this;
    return o.setPaused(r.scope, !1).then(() => (r._paused = !1, q(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "resume", error: l });
    });
  }, s.prototype._onPause = function() {
    const r = this;
    return o.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, q(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "pause", error: l });
    });
  }, s.prototype._onDrain = function() {
    const r = this;
    return o.resetFailed(r.scope).then(() => {
      const l = r._drainPromise;
      return l ? l.then(() => r._drain()) : r._drain();
    }).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: l });
    });
  }, s.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((l) => clearTimeout(l)), r._timers.clear(), o.clear(r.scope).then(() => {
      r._paused = !1, q(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), q(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "clear", error: l });
    });
  }, s.prototype._bindEvents = function() {
    const r = this;
    r._handlers = {
      enqueue: (l) => r._onEnqueue(l),
      ack: (l) => r._onAck(l),
      nack: (l) => r._onNack(l),
      remap: (l) => r._onRemap(l),
      resolveCreate: (l) => r._onResolveCreate(l),
      resume: () => r._onResume(),
      pause: () => r._onPause(),
      drain: () => r._onDrain(),
      clear: () => r._onClear()
    }, r.dom.addEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.addEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.addEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.addEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.addEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.addEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.addEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.addEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.addEventListener("ashlar-api-queue:request-clear", r._handlers.clear);
  }, s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((l) => clearTimeout(l)), r._timers.clear(), delete r.dom[e];
  }, z(t, e, s, "ashlar-api-queue", {
    attributes: i
  });
})();
function qa(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Kt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function zs(t, e, n) {
  const a = qa(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
}
function Ks(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function js(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function Ws(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", c = e.yField || "value", d = e.includeZero !== !1, i = zs(e.padding, n.width, n.height), o = Array.isArray(t) ? t : [], s = [];
  for (let C = 0; C < o.length; C++) {
    const R = o[C] || {}, y = qa(R[c]);
    y !== null && s.push({
      record: R,
      sourceIndex: C,
      label: R[a] == null ? String(C + 1) : String(R[a]),
      value: y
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
  let r = s[0].value, l = s[0].value;
  for (let C = 1; C < s.length; C++)
    s[C].value < r && (r = s[C].value), s[C].value > l && (l = s[C].value);
  let f = r, g = l;
  d && (f = Math.min(0, f), g = Math.max(0, g)), f === g && (g === 0 ? g = 1 : g > 0 ? f = 0 : g = 0);
  const u = Math.max(1, n.width - i * 2), h = Math.max(1, n.height - i * 2), v = g - f, m = n.y + n.height - i - (0 - f) / v * h, p = [];
  for (let C = 0; C < s.length; C++) {
    const R = s[C], y = s.length === 1 ? 0.5 : C / (s.length - 1), _ = n.x + i + y * u, E = n.y + n.height - i - (R.value - f) / v * h;
    p.push({
      record: R.record,
      sourceIndex: R.sourceIndex,
      label: R.label,
      value: R.value,
      x: _,
      y: E,
      pointString: Kt(_) + "," + Kt(E)
    });
  }
  const A = p.map((C) => C.pointString).join(" ");
  let S = "";
  if (p.length > 0) {
    const C = p[0], R = p[p.length - 1], y = Kt(C.x) + "," + Kt(m), _ = Kt(R.x) + "," + Kt(m);
    S = y + " " + A + " " + _;
  }
  return {
    points: p,
    linePoints: A,
    areaPoints: S,
    count: p.length,
    min: r,
    max: l,
    domainMin: f,
    domainMax: g,
    baselineY: m
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const l = r[e];
    l && l.requestData();
  }
  function c(r) {
    const l = r[e];
    l && l._render();
  }
  const d = {
    "data-ashlar-chart": { prop: "name", type: "string", read: Q, fallback: "", effect: c, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: c, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: c, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: c, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: c, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: c, description: "Forces Y axis scale to start at zero" }
  }, i = Y(d);
  function o(r, l) {
    r && (r.textContent = l);
  }
  function s(r) {
    this.dom = r, X(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const l = this;
    return this._onSetData = function(f) {
      const g = f.detail || {};
      l._data = Array.isArray(g.data) ? g.data : [], l.isLoaded = !0, l._setLoading(!1), l._render();
    }, this._onSetLoading = function(f) {
      l._setLoading(!!(f.detail && f.detail.loading));
    }, this._onRefresh = function() {
      l.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), l = r === null ? NaN : Number(r), f = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(l) && l >= 0 ? l : 16,
      type: f === "area" || f === "polygon" ? "area" : "line",
      viewBox: this.plot && Ks(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, s.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const l = this.name + "-label", f = '[data-ashlar-template="' + l + '"]';
    if (!this.dom.querySelector(f) && !document.querySelector(f)) return;
    const g = rt(this.dom, l, "ashlar-chart");
    if (!g) return;
    const u = Z(this.dom);
    for (const h of r.points) {
      const v = g.cloneNode(!0);
      Sn(v, {
        label: h.label,
        value: nt(h.value, u)
      }), this.labels.appendChild(v);
    }
  }, s.prototype._render = function() {
    const r = this._readOptions(), l = Ws(this._data, r);
    this.model = l, this.line && (this.line.setAttribute("points", l.linePoints), this.line.toggleAttribute("hidden", l.count === 0)), this.area && (this.area.setAttribute("points", l.areaPoints), this.area.toggleAttribute("hidden", l.count === 0 || r.type !== "area"));
    const f = l.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", f), this.empty && this.empty.toggleAttribute("hidden", !f);
    const g = Z(this.dom);
    o(this.minimum, nt(l.min, g)), o(this.maximum, nt(l.max, g)), o(this.count, nt(l.count, g)), this._renderLabels(l), q(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: l.count,
      min: l.min,
      max: l.max
    });
  }, s.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, q(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: js(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, z(t, e, s, "ashlar-chart", {
    attributes: d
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
  function c(d) {
    this.dom = d, X(this, d, a);
    const i = this;
    return this._onSetData = function(o) {
      o.detail && i._rebuild(o.detail.data || []);
    }, d.addEventListener("ashlar-options:set-data", this._onSetData), q(d, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  c.prototype._rebuild = function(d) {
    const i = this.dom, o = this._valueField, s = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, l = i.querySelectorAll("option");
    for (let g = l.length - 1; g >= 0; g--)
      l[g].value !== "" && i.removeChild(l[g]);
    for (let g = 0; g < d.length; g++) {
      const u = d[g], h = document.createElement("option");
      h.value = String(u[o]), h.textContent = u[s] != null ? u[s] : "", i.appendChild(h);
    }
    const f = i.options;
    for (let g = 0; g < f.length; g++)
      if (f[g].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, z(t, e, c, "ashlar-options", {
    attributes: n
  });
})();
function Vs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const c = {};
  return c[n] = [a], c;
}
function Gs(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: Q, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: Q, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, a = Y(n);
  function c(d) {
    return this.dom = d, X(this, d, a), this._onSetCount = function(i) {
      d.textContent = Gs(i.detail && i.detail.count), d.classList.remove("is-loading");
    }, d.addEventListener("ashlar-stat:set-count", this._onSetCount), q(d, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: Vs(this._filterRaw)
    }), this;
  }
  c.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, z(t, e, c, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set();
  let d = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), o = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), s = "ashlar_icon:", r = "ashlar_icon:v", l = "1";
  function f() {
    try {
      if (localStorage.getItem(r) !== l) {
        for (let A = localStorage.length - 1; A >= 0; A--) {
          const S = localStorage.key(A);
          S && S.indexOf(s) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, l);
      }
    } catch {
    }
  }
  f();
  function g() {
    return d || (d = document.getElementById(t), d || (d = document.createElementNS("http://www.w3.org/2000/svg", "svg"), d.id = t, d.setAttribute("hidden", ""), d.setAttribute("aria-hidden", "true"), d.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(d, document.body.firstChild))), d;
  }
  function u(A) {
    return A.indexOf(n) === 0 ? o + "/" + A.slice(n.length) + ".svg" : i + "/" + A.slice(e.length) + ".svg";
  }
  function h(A, S) {
    const C = S.match(/viewBox="([^"]+)"/), R = C ? C[1] : "0 0 24 24", y = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), _ = y ? y[1].trim() : "", E = S.match(/<svg([^>]*)>/i), w = E ? E[1] : "", b = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    b.id = A, b.setAttribute("viewBox", R), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(T) {
      const L = w.match(new RegExp(T + '="([^"]*)"'));
      L && b.setAttribute(T, L[1]);
    }), b.innerHTML = _, g().querySelector("defs").appendChild(b);
  }
  function v(A) {
    if (a.has(A) || c.has(A)) return;
    if (A.indexOf(n) === 0 && !o) {
      j("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", A);
      return;
    }
    const S = A.slice(1);
    try {
      const R = localStorage.getItem(s + S);
      if (R) {
        h(S, R), a.add(A);
        return;
      }
    } catch {
    }
    c.add(A);
    const C = u(A);
    fetch(C).then(function(R) {
      if (!R.ok) throw new Error(R.status);
      return R.text();
    }).then(function(R) {
      h(S, R), a.add(A), c.delete(A);
      try {
        localStorage.setItem(s + S, R);
      } catch {
      }
    }).catch(function(R) {
      console.error("[ashlar-icon] Fetch failed for:", S, R), c.delete(A);
    });
  }
  function m(A) {
    const S = 'use[href^="' + e + '"], use[href^="' + n + '"]', C = A.querySelectorAll ? A.querySelectorAll(S) : [];
    if (A.matches && A.matches(S)) {
      const R = A.getAttribute("href");
      R && v(R);
    }
    Array.prototype.forEach.call(C, function(R) {
      const y = R.getAttribute("href");
      y && v(y);
    });
  }
  function p() {
    m(document), gt(function() {
      Ne({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(A) {
          m(A);
        }
      }), Qt(["href"], function(A) {
        if ((A.tagName ? A.tagName.toLowerCase() : "") === "use") {
          const C = A.getAttribute("href");
          C && (C.indexOf(e) === 0 || C.indexOf(n) === 0) && v(C);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", p) : p();
})();
const Mn = /* @__PURE__ */ new Set([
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
  "data-ashlar-floating-stacked",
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
function $s(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let a = 0; a <= e.length; a++) n[a] = [a];
  for (let a = 0; a <= t.length; a++) n[0][a] = a;
  for (let a = 1; a <= e.length; a++)
    for (let c = 1; c <= t.length; c++)
      e.charAt(a - 1) === t.charAt(c - 1) ? n[a][c] = n[a - 1][c - 1] : n[a][c] = Math.min(
        n[a - 1][c - 1] + 1,
        n[a][c - 1] + 1,
        n[a - 1][c] + 1
      );
  return n[e.length][t.length];
}
function Qs(t, e = Mn) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const c = Math.max(3, Math.floor(t.length * 0.4));
  for (const d of e) {
    if (Math.abs(t.length - d.length) > 3 || Math.abs(t.length - d.length) >= a) continue;
    const i = $s(t, d);
    i < a && (a = i, n = d);
  }
  return a <= c ? n : null;
}
function Ia(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Xs(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], c = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < c.length; d++) {
    const i = c[d];
    if (i.attributes)
      for (let o = 0; o < i.attributes.length; o++) {
        const s = i.attributes[o];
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
          e.getElementById(r) || e.querySelector("#" + Ia(r)) || a.push({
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
function Ys(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], c = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < c.length; d++) {
    const i = c[d];
    if (i.attributes)
      for (let o = 0; o < i.attributes.length; o++) {
        const s = i.attributes[o];
        if (s.name.startsWith("data-ashlar-") && (s.name.endsWith("-source") || s.name.endsWith("-store")) && s.name !== "data-ashlar-data-store") {
          const l = (s.value || "").trim();
          if (!l) {
            a.push({
              type: "store-empty",
              element: i,
              attribute: s.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${i.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          const f = Ia(l), g = e.querySelector(`[data-ashlar-data-store="${f}"], [data-ashlar-store="${f}"]`), u = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(l);
          !g && !u && a.push({
            type: "store-unresolved",
            element: i,
            attribute: s.name,
            storeName: l,
            message: `[ashlar-debug] Unresolved store reference: <${i.tagName.toLowerCase()} ${s.name}="${l}"> targets store "${l}", but no [data-ashlar-data-store="${l}"] exists in the document.`
          });
        }
      }
  }
  return a;
}
function Js(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const c = /* @__PURE__ */ new Map();
  for (let d = 0; d < a.length; d++) {
    const i = a[d], o = (i.getAttribute("data-ashlar-data-store") || "").trim();
    o && (c.has(o) || c.set(o, []), c.get(o).push(i));
  }
  for (const [d, i] of c.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: d,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${d}". Store names must be unique across the document.`
    });
  return n;
}
function Zs(t = typeof document < "u" ? document : null, e = Mn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], c = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < c.length; d++) {
    const i = c[d];
    if (i.attributes)
      for (let o = 0; o < i.attributes.length; o++) {
        const s = i.attributes[o];
        if (!s.name.startsWith("data-ashlar-") || e.has(s.name)) continue;
        const r = Qs(s.name, e);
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
function _n(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || Mn, a = Xs(t), c = Ys(t), d = Js(t), i = Zs(t, n), o = [
    ...a,
    ...c,
    ...d,
    ...i
  ];
  if (!e.silent)
    for (let s = 0; s < o.length; s++)
      console.warn(o[s].message);
  return {
    idIssues: a,
    storeIssues: c,
    uniquenessIssues: d,
    spellingIssues: i,
    total: o.length
  };
}
let Je = null;
function be(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !Ie()) return;
  clearTimeout(Je);
  const a = () => {
    Je = setTimeout(() => {
      Je = null;
      const c = _n(t);
      n && n(c);
    }, e);
  };
  if (Or() > 0) return dt(a);
  a();
}
function to(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Dt = [];
function eo() {
  Dt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Dt.push(document.body);
}
function Da(t) {
  if (t === window || t === document)
    return Dt.indexOf(document.body) !== -1;
  for (let e = 0; e < Dt.length; e++)
    if (Dt[e].contains(t)) return !0;
  return !1;
}
function no(t, e, n, a) {
  Da(n) && to(t, e, n, a);
}
function yn() {
  eo(), Pa(Dt.length > 0 ? no : null, Dt.length > 0 ? Da : null);
}
function _r() {
  yn();
}
function ro() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, gt(function() {
    yn(), Qt(["data-ashlar-debug"], yn);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  ro();
  function a(d) {
    return this.dom = d, be(d), _r(), this;
  }
  a.prototype.verify = function(d, i) {
    return _n(d || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], _r();
  };
  const c = z(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (d) => be(d),
    onSubtreeChange: (d) => be(d)
  });
  c.verify = function(d, i) {
    return _n(d || document, i);
  }, c.schedule = function(d, i, o) {
    return be(d || document, i, o);
  };
})();
