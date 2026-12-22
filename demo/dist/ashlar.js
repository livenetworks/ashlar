function Mr() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function Ke() {
  return Mr() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function kt(t) {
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
  kt(n) && console.warn(t, ...e);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {});
function Za(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function ti(t) {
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
function Y(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a);
  const o = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(o), o;
}
function Nr(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, q(t.dom, e, a);
}
function Xt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function vt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      vt(t, e);
    }), j("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function bt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Ut(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function ei(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function Mn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function ni(t, e) {
  return !t || !document.contains(t) || Mn(t) || e && typeof t[e] != "function" ? !1 : bt(t);
}
const ri = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), ai = /^(?:https?|mailto|tel):/i, ii = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, si = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function je(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function Ve(t) {
  return !t || typeof t != "string" ? !1 : ri.has(t.trim().toLowerCase());
}
function zt(t, e) {
  if (t == null) return !0;
  const n = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!n || !si.test(n) || ai.test(n)) return !0;
  const a = e ? String(e).trim().toLowerCase() : "";
  return !!((a === "src" || a === "poster") && ii.test(n));
}
function Fr(t, e) {
  if (!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  if (!n) return !1;
  const a = n.trim();
  if (!a || !zt(a, "href")) return !1;
  const o = e.getAttribute("target");
  if (o && o.trim().toLowerCase() !== "_self" || e.hasAttribute("download")) return !1;
  const d = a.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (/^(?:mailto|tel):/i.test(d) || a === "#" || a.startsWith("#")) return !1;
  const i = typeof window < "u" && window.location ? window.location : null;
  if (i && i.origin && i.origin !== "null")
    try {
      const l = new URL(a, i.href || i.origin);
      if (l.origin === "null" || l.protocol !== "http:" && l.protocol !== "https:" || l.origin !== i.origin) return !1;
    } catch {
      return !1;
    }
  else if (/^\/\//.test(d) || i && e.hostname && e.hostname !== i.hostname) return !1;
  return !0;
}
function Ct(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ashlar-value") ? t.getAttribute("data-ashlar-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function ft(t, e, n) {
  if (e) {
    if (!t.has(e)) {
      const a = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: a }), a && e.classList.remove("hidden");
    }
    e.hidden = n;
  }
}
function Yt(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function Pr(t, e) {
  if (t === e) return 0;
  const n = t.compareDocumentPosition(e);
  return n & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : n & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
}
function Br(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function Nn(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, o = {}, d = t.elements, i = {};
  if (n)
    for (let l = 0; l < d.length; l++) {
      const s = d[l];
      s.name && s.type === "checkbox" && !s.disabled && (i[s.name] = (i[s.name] || 0) + 1);
    }
  for (let l = 0; l < d.length; l++) {
    const s = d[l];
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
function Re(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function Fn(t, e) {
  const n = t.elements, a = [], o = {};
  for (let d = 0; d < n.length; d++) {
    const i = n[d];
    i.name && i.type === "checkbox" && (o[i.name] = (o[i.name] || 0) + 1);
  }
  for (let d = 0; d < n.length; d++) {
    const i = n[d];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const l = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!l || !(l in e)) continue;
    const s = e[l];
    if (i.type === "checkbox") {
      if (Array.isArray(s))
        i.checked = s.indexOf(i.value) !== -1;
      else if (o[i.name] > 1) {
        const r = String(s).split(",").map(function(c) {
          return c.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = Re(s);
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
function he(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(o) {
      a ? a.call(this, o, (d) => e.set.call(this, d)) : e.set.call(this, o);
    },
    configurable: !0
  });
}
function oi(t) {
  return t.form !== void 0 ? t.form : t.closest ? t.closest("form") : null;
}
const Ie = /* @__PURE__ */ new WeakMap(), Zn = /* @__PURE__ */ new WeakSet();
let pn = 0;
function Ze(t, e, n) {
  const a = Ie.get(t);
  !a || oi(t) !== e || a.forEach(function(o) {
    o.queue(n);
  });
}
function li(t) {
  const e = t.target;
  if (e) {
    if (Ze(e, e, t), e.elements)
      for (let n = 0; n < e.elements.length; n++) Ze(e.elements[n], e, t);
    if (pn > 0 && e.querySelectorAll) {
      const n = e.querySelectorAll("*");
      for (let a = 0; a < n.length; a++) Ze(n[a], e, t);
    }
  }
}
function ge(t, e) {
  Zn.has(document) || (Zn.add(document), document.addEventListener("reset", li, !0));
  const n = t.form === void 0;
  n && pn++;
  let a = [], o = null;
  function d() {
    clearTimeout(o), o = null, a = [];
  }
  function i() {
    const r = a.some(function(c) {
      return !c.defaultPrevented;
    });
    d(), r && t.isConnected && e();
  }
  const l = {
    queue: function(r) {
      a[a.length - 1] !== r && (a.push(r), o === null && (o = setTimeout(i, 0)));
    }
  };
  let s = Ie.get(t);
  return s || (s = /* @__PURE__ */ new Set(), Ie.set(t, s)), s.add(l), {
    cancel: d,
    dispose: function() {
      d(), s.delete(l) && (s.size || Ie.delete(t), n && pn--);
    }
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = Re, window.Ashlar.populateForm = Fn, window.Ashlar.serializeForm = Nn, window.Ashlar.resolveFormMethod = Br);
function Rt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function re(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function Ur(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const Hr = {};
function ci(t, e) {
  Hr[t] = e;
}
function di(t) {
  return Hr[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = ci, window.Ashlar.getDataMapper = di);
function nt(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function ee() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, vt(function() {
    new MutationObserver(function() {
      q(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const zr = {};
function Wr(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  zr[n] = e;
}
function Nt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return zr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = Wr, window.Ashlar.getLocaleFallback = Nt, window.Ashlar.ensureLocaleObserver = ee);
function ui(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const l = t[i];
    let s = 0, r = a.length;
    for (; s < r; ) {
      const c = s + r >> 1;
      t[a[c]] < l ? s = c + 1 : r = c;
    }
    n[i] = s > 0 ? a[s - 1] : -1, a[s] = i;
  }
  const o = new Array(a.length);
  let d = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    o[i] = t[d], d = n[d];
  return o;
}
function hi(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function Et(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const o = /* @__PURE__ */ new Map();
  for (let u = 0; u < e.length; u++) o.set(e[u], u);
  const d = [];
  let i = !0, l = !1;
  for (let u = t.firstChild; u; u = u.nextSibling) {
    const p = o.get(u);
    if (p === void 0) {
      l = !0;
      continue;
    }
    d.length && p < d[d.length - 1] && (i = !1), d.push(p);
  }
  if (l)
    if (!d.length)
      t.textContent = "";
    else
      for (let u = t.firstChild; u; ) {
        const p = u.nextSibling;
        o.has(u) || t.removeChild(u), u = p;
      }
  const s = new Uint8Array(e.length), r = i ? d : ui(d);
  for (let u = 0; u < r.length; u++) s[r[u]] = 1;
  let c = null, f = null, g = null;
  for (let u = e.length - 1; u >= 0; u--) {
    const p = e[u];
    if (p.parentNode !== t) {
      f || (f = document.createDocumentFragment()), f.insertBefore(p, f.firstChild), g = p;
      continue;
    }
    f && (t.insertBefore(f, c), f = null, c = g), !s[u] && p.nextSibling !== c && hi(t, p, c), c = p;
  }
  f && t.insertBefore(f, c);
}
const tr = {}, Ae = /* @__PURE__ */ new Map();
function qe(t, e) {
  let n = Ae.has(t) ? Ae.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? Ae.set(t, new WeakRef(n)) : Ae.delete(t)), n ? n.content.cloneNode(!0) : (j("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function lt(t, e, n) {
  if (t) {
    const a = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (a) return a.content.cloneNode(!0);
  }
  return qe(e, n);
}
const Pn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function se(t, e) {
  const n = e.parentElement, a = n ? n.closest(Pn) : null;
  return a !== null && a !== t && t.contains(a);
}
function Kr(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function dt(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(Pn) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let l = 0; l < a.length; l++) {
    const s = a[l], r = e[s.getAttribute("data-ashlar-field")];
    r === void 0 || n && se(t, s) || Kr(s, r);
  }
  const o = t.querySelectorAll("[data-ashlar-attr]");
  for (let l = 0; l < o.length; l++) {
    const s = o[l];
    if (n && se(t, s)) continue;
    const r = s.getAttribute("data-ashlar-attr").split(",");
    for (let c = 0; c < r.length; c++) {
      const f = r[c].trim().split(":");
      if (f.length !== 2) continue;
      const g = f[0].trim();
      if (je(g)) {
        j('[ashlar-core] Refusing to bind unsafe attribute "' + g + '" in data-ashlar-attr', s);
        continue;
      }
      const u = e[f[1].trim()];
      if (u !== void 0)
        if (u === null)
          s.hasAttribute(g) && s.removeAttribute(g), g === "value" && "value" in s && s.value !== "" && (s.value = "");
        else {
          const p = String(u);
          if (Ve(g) && !zt(p, g)) {
            j('[ashlar-core] Refusing unsafe URL for "' + g + '" in fill()', s), s.hasAttribute(g) && s.removeAttribute(g);
            continue;
          }
          s.getAttribute(g) !== p && (s.setAttribute(g, p), g === "value" && "value" in s && (s.value = p));
        }
    }
  }
  const d = t.querySelectorAll("[data-ashlar-show]");
  for (let l = 0; l < d.length; l++) {
    const s = d[l], r = s.getAttribute("data-ashlar-show");
    r in e && !(n && se(t, s)) && s.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let l = 0; l < i.length; l++) {
    const s = i[l];
    if (n && se(t, s)) continue;
    const r = s.getAttribute("data-ashlar-class").split(",");
    for (let c = 0; c < r.length; c++) {
      const f = r[c].trim().split(":");
      if (f.length !== 2) continue;
      const g = f[0].trim(), u = f[1].trim();
      u in e && s.classList.toggle(g, !!e[u]);
    }
  }
  return t;
}
function fi(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let a = 0; a < n.length; a++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[a], e ?? null), n[a].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      dt(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(Pn) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let o = 0; o < a.length; o++)
        n && se(e, a[o]) || Kr(a[o], null);
    }
})));
function Bn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    d.textContent.indexOf("{{") !== -1 && (d.textContent = d.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, l) {
        return e[l] != null ? e[l] : "";
      }
    ));
  }
  const a = function(d, i) {
    return e[i] != null ? e[i] : "";
  }, o = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && o.push(t);
  for (let d = 0; d < o.length; d++) {
    const i = o[d], l = Array.from(i.attributes);
    for (let s = 0; s < l.length; s++) {
      const r = l[s];
      if (r.value.indexOf("{{") !== -1) {
        if (je(r.name)) {
          j('[ashlar-core] Refusing to interpolate unsafe attribute "' + r.name + '" in fillTemplate()', i);
          continue;
        }
        const c = r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a);
        if (Ve(r.name) && !zt(c, r.name)) {
          j('[ashlar-core] Refusing unsafe URL for "' + r.name + '" in fillTemplate()', i), i.removeAttribute(r.name);
          continue;
        }
        i.setAttribute(r.name, c);
      }
    }
  }
  return t;
}
const pi = /\{\{\s*(\w+)\s*\}\}/g;
function er(t, e) {
  return t.replace(pi, function(n, a) {
    const o = e[a];
    return o ?? "";
  });
}
function jr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const d = n.currentNode;
    if (d.nodeValue.indexOf("{{") === -1) continue;
    const i = d.parentNode;
    e.push({ node: d, el: i.childNodes.length === 1 ? i : null, raw: d.nodeValue, last: d.nodeValue });
  }
  const a = [], o = Array.from(t.querySelectorAll("*"));
  o.push(t);
  for (let d = 0; d < o.length; d++) {
    const i = o[d].attributes;
    for (let l = 0; l < i.length; l++)
      if (i[l].value.indexOf("{{") !== -1) {
        if (je(i[l].name)) {
          j('[ashlar-core] Refusing to compile unsafe attribute "' + i[l].name + '" in compileTokens()', o[d]);
          continue;
        }
        a.push({ el: o[d], name: i[l].name, raw: i[l].value, last: i[l].value });
      }
  }
  return { texts: e, attrs: a };
}
function mn(t, e) {
  const n = t.texts;
  for (let o = 0; o < n.length; o++) {
    const d = n[o], i = er(d.raw, e);
    i !== d.last && (d.last = i, d.el ? d.el.textContent = i : d.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let o = 0; o < a.length; o++) {
    const d = a[o], i = er(d.raw, e);
    if (Ve(d.name) && !zt(i, d.name)) {
      d.last !== tr && j('[ashlar-core] Refusing unsafe URL for "' + d.name + '" in applyTokens()', d.el), d.last = tr, d.el.hasAttribute(d.name) && d.el.removeAttribute(d.name);
      continue;
    }
    i !== d.last && (d.last = i, d.el.setAttribute(d.name, i), d.name === "value" && "value" in d.el && (d.el.value = i));
  }
}
function De(t, e, n, a, o) {
  const d = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const r = n[s];
    r !== null && (d.has(r) ? i.add(r) : d.add(r));
  }
  if (!i.size || !kt(a)) return;
  const l = o ? o + ' "' + e + '"' : '"' + e + '"';
  j(
    "[" + (t || "ashlar-core") + "] " + l + ": duplicate keys " + Array.from(i).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    a
  );
}
const nr = "data-ashlar-render-key", rr = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function ar(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const o = t.slice(n, a), d = e.toLowerCase();
  rr.lastIndex = 0;
  let i;
  for (; (i = rr.exec(o)) !== null; )
    if (i[1].toLowerCase() === d) {
      const l = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return l !== "" ? l : null;
    }
  return null;
}
function Oe(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && ar(t.html, e) || ar(t.html, "id") : null : null;
}
function Jt() {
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
function mi(t, e, n, a, o, d) {
  const i = Jt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const c = r.nodeType === 1 ? r.getAttribute(nr) : null;
    c !== null && i.add(c, r);
  }
  const l = [], s = [];
  for (let r = 0; r < e.length; r++) {
    const c = e[r], f = String(a(c));
    l.push(f);
    let g = i.take(f);
    if (!g) {
      const u = qe(n, d);
      if (!u || (Bn(u, c), g = u.firstElementChild, !g)) continue;
      g.setAttribute(nr, f);
    }
    o(g, c, r), s.push(g);
  }
  Et(t, s), De(d || "ashlar-core", n, l, t, "renderList");
}
function Un(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let o = 0; o < a.length; o++)
    n[a[o].getAttribute(e)] = a[o].textContent, a[o].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = Bn, window.Ashlar.fill = dt, window.Ashlar.ashlarFill = fi, window.Ashlar.renderList = mi);
function Z(t, e, n) {
  const a = t.getAttribute(e);
  return a === null ? n : a;
}
function Zt(t, e, n) {
  const a = parseInt(t.getAttribute(e), 10);
  return isNaN(a) ? n : a;
}
function Dt(t, e, n = !1) {
  const a = t.getAttribute(e);
  if (a === null) return !!n;
  const o = a.trim().toLowerCase();
  return !(o === "false" || o === "0");
}
function Hn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const tn = /* @__PURE__ */ new Map();
function Vr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (tn.has(n)) return tn.get(n);
  const a = new Set(t || []), o = function(d, i) {
    const l = d.getAttribute(i);
    return l !== null && a.has(l) ? l : e;
  };
  return tn.set(n, o), o;
}
function Me(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function zn(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function Gr(t, e, n, a, o) {
  if (!t || e === null) return !0;
  const d = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const l = (s) => {
    o ? j(s, o) : j(s);
  };
  if (i === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (l(`[${d}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (l(`[${d}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return l(`[${d}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (l(`[${d}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (l(`[${d}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (l(`[${d}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return l(`[${d}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function tt(t, e, n) {
  for (const a in n) {
    const [o, d, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return o(e, d, i);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function et(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    if (!a || !a.prop) continue;
    let o = a.read;
    if (!o && a.type)
      switch (a.type) {
        case "enum":
          o = Vr(a.values, a.fallback);
          break;
        case "integer":
          o = Zt;
          break;
        case "float":
          o = Me;
          break;
        case "boolean":
          o = Dt;
          break;
        case "list":
          o = Hn;
          break;
        case "json":
          o = zn;
          break;
        case "string":
        default:
          o = Z;
          break;
      }
    o || (o = Z), e[a.prop] = [o, n, a.fallback];
  }
  return e;
}
function gi(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
  }
  return Object.keys(e).length ? e : null;
}
function _i(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = tt, window.Ashlar.attrSpec = et, window.Ashlar.attrStr = Z, window.Ashlar.attrInt = Zt, window.Ashlar.attrBool = Dt, window.Ashlar.attrList = Hn, window.Ashlar.attrEnum = Vr, window.Ashlar.attrFloat = Me, window.Ashlar.attrJson = zn);
const en = 100, gn = /* @__PURE__ */ new Map();
let _n = !1;
function yi() {
  gn.clear(), _n = !1;
}
function $r() {
  return Mr() ? {} : null;
}
function Qr(t, e, n, a) {
  let o = gn.get(e);
  o || gn.set(e, o = /* @__PURE__ */ new Map());
  let d = o.get(n);
  d || o.set(n, d = { count: 0, round: null }), d.round !== t && (d.round = t, _n || (_n = !0, setTimeout(yi, 0)), ++d.count === en && j(
    n ? "[ashlar-core] " + a + ': the effect for "' + n + '" ran ' + en + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + en + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Ne(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function Xr(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const d = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(d) && Ne(t, i), t.querySelectorAll) {
    const l = t.querySelectorAll(d);
    for (let s = 0; s < l.length; s++)
      Ne(l[s], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function bi() {
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = (window.Ashlar._bootHolds || 0) + 1);
}
function nn() {
  if (typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = Math.max(0, (window.Ashlar._bootHolds || 0) - 1), window.Ashlar._bootHolds === 0 && window.Ashlar._bootQueue)) {
    const t = window.Ashlar._bootQueue;
    window.Ashlar._bootQueue = [];
    for (let e = 0; e < t.length; e++)
      t[e]();
  }
}
function Yr() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function pt(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function Ge() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function Jr(t) {
  const e = Ge(), n = t.observed || [];
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    e.byAttr.has(o) || e.byAttr.set(o, []), e.byAttr.get(o).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const o = e.byDeclaredAttr.get(a);
      o.some((d) => d.componentTag === t.componentTag) || o.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = _i(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const o of a)
        e.byReactive.has(o) || e.byReactive.set(o, []), e.byReactive.get(o).push(t);
  }
  t.persist && e.persist.push(t), Wn();
}
function Zr() {
  if (Ke()) return null;
  const t = Ge();
  if (t.reactiveWildcard.length > 0) return null;
  const e = /* @__PURE__ */ new Set();
  for (const n of t.byAttr.keys()) e.add(n);
  for (const n of t.byReactive.keys()) e.add(n);
  if (t.byDeclaredAttr)
    for (const n of t.byDeclaredAttr.keys()) e.add(n);
  return e.size || e.add("data-ashlar-debug"), Array.from(e);
}
function ta(t) {
  const e = $r();
  for (let n = 0; n < t.length; n++)
    try {
      vi(t[n], e);
    } catch (a) {
      console.error("[ashlar-core] mutation handler failed", t[n].target, a);
    }
}
function wi() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const n = Zr(), a = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  n && (a.attributeFilter = n), t.observe(document.body, a), e.length && ta(e);
}
function Wn() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(wi));
}
function ir(t, e, n, a, o) {
  for (let d = 0; d < t.length; d++) {
    const i = t[d];
    if (!e[i.attribute]) continue;
    const s = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    s && (o && Qr(o, e, n, i.componentTag), s(e, n, a));
  }
}
function vi(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, o = Ge(), d = o.byAttr.get(n), i = n.indexOf("data-") === 0 ? o.byReactive.get(n) : void 0, l = !!(o.byDeclaredAttr && o.byDeclaredAttr.has(n));
  if (!a && !d && !i && !(l && kt(t.target)))
    return;
  const s = t.target;
  if (t.oldValue === s.getAttribute(n)) return;
  if (l && kt(s)) {
    const c = o.byDeclaredAttr.get(n), f = s.getAttribute(n);
    for (let g = 0; g < c.length; g++)
      Gr(c[g].spec, f, n, c[g].componentTag, s);
  }
  if (window.Ashlar._debugSink && (a || d || i) && window.Ashlar._debugSink("attr", n, s, { oldValue: t.oldValue, newValue: s.getAttribute(n) }), i && ir(i, s, n, t.oldValue, e), a && o.reactiveWildcard.length && ir(o.reactiveWildcard, s, n, t.oldValue, e), !d) return;
  const r = d.length > 1 ? d.slice() : d;
  for (let c = 0; c < r.length; c++) {
    const f = r[c];
    if (!f._ashlarDisposed) {
      if (f.handler) {
        f.handler(s, n, t.oldValue);
        continue;
      }
      f.onAttributeChange && s[f.attribute] ? f.onAttributeChange(s, n) : (Xr(s, f.selector, f.attribute, f.ComponentFn), f.onInit && f.onInit(s));
    }
  }
}
function ea() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = Wn, vt(function() {
    const t = new MutationObserver(ta);
    window.Ashlar._attrObserver = t;
    const e = Zr(), n = {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    };
    e && (n.attributeFilter = e), t.observe(document.body, n);
  }, "ashlar-core"));
}
function Fe() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function Pe() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function sr(t, e) {
  if (!document.contains(t))
    for (let n = 0; n < e.length; n++) {
      const a = e[n];
      if (!a._ashlarDisposed) {
        if (a.attribute) {
          const o = t[a.attribute];
          if (!o) continue;
          if (typeof o.destroy == "function")
            try {
              o.destroy();
            } catch (d) {
              console.error("[" + a.attribute + "] destroy failed", t, d);
            }
          if (delete t[a.attribute], document.contains(t)) return;
        } else if (a.onDestroy && a.query && t.matches && t.matches(a.query) && (a.onDestroy(t), document.contains(t)))
          return;
      }
    }
}
function na(t) {
  const e = Fe();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const i = n.nodeType === 1 ? n : n.parentElement;
    if (i && (i.isContentEditable || i.closest && i.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = e.slice(), o = Pe(), d = o.length ? o.slice() : o;
  if (t.target && d.length)
    for (let i = 0; i < d.length; i++) {
      const l = d[i];
      if (l._ashlarDisposed) continue;
      const s = l.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(s) ? t.target : t.target.closest ? t.target.closest(s) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(s) : null;
      r && l.onSubtreeChange(r, t);
    }
  for (let i = 0; i < t.addedNodes.length; i++) {
    const l = t.addedNodes[i];
    if (l.nodeType !== 1) continue;
    const s = !!(l.firstElementChild || l.children && l.children.length);
    for (let r = 0; r < a.length; r++) {
      const c = a[r];
      if (c._ashlarDisposed) continue;
      const f = c.query;
      if (f && (l.matches && l.matches(f) && (c.ComponentFn && Ne(l, c), c.onInit && c.onInit(l)), s && l.querySelectorAll)) {
        const g = l.querySelectorAll(f);
        for (let u = 0; u < g.length; u++)
          c.ComponentFn && Ne(g[u], c), c.onInit && c.onInit(g[u]);
      }
    }
  }
  for (let i = 0; i < t.removedNodes.length; i++) {
    const l = t.removedNodes[i];
    if (!(l.nodeType !== 1 || document.contains(l)) && (sr(l, a), (l.firstElementChild || l.children && l.children.length) && l.querySelectorAll)) {
      const s = l.querySelectorAll("*");
      for (let r = 0; r < s.length; r++) sr(s[r], a);
    }
  }
}
function yn() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, vt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            na(a);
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
function Kn(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (o.type === "childList")
      try {
        na(o);
      } catch (d) {
        console.error("[ashlar-core] lifecycle handler failed", o.target, d);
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
function Wt(t, e) {
  const n = t ? Array.from(t) : [], a = { observed: n, handler: e };
  Jr(a), ea();
  let o = !1;
  return function() {
    if (o) return;
    o = !0, a._ashlarDisposed = !0;
    const i = Ge();
    for (let l = 0; l < n.length; l++) {
      const s = n[l], r = i.byAttr.get(s);
      if (r) {
        const c = r.indexOf(a);
        c !== -1 && r.splice(c, 1), r.length || i.byAttr.delete(s);
      }
    }
    Wn();
  };
}
function Ai() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || /* @__PURE__ */ new WeakMap();
}
function _e(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = Fe(), n = Ai();
  if (e.indexOf(t) !== -1 && n.has(t))
    return yn(), n.get(t);
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && Pe().push(t)), yn();
  let a = !1;
  function o() {
    if (a) return;
    a = !0, n.get(t) === o && n.delete(t), t._ashlarDisposed = !0;
    const d = Fe(), i = d.indexOf(t);
    i !== -1 && d.splice(i, 1);
    const l = Pe(), s = l.indexOf(t);
    s !== -1 && l.splice(s, 1);
  }
  return n.set(t, o), o;
}
function V(t, e, n, a, o = {}) {
  const d = o.extraAttributes || [], i = o.onAttributeChange || null, l = o.onSubtreeChange || null, s = o.onInit || null, r = o.onAttrChange || null, c = o.effects || null, f = o.attributes || null, g = f ? gi(f) : c, u = f ? new Set(Object.keys(f)) : null, p = o.persist || null;
  function b(x) {
    const y = x || document.body;
    if (Xr(y, t, e, n), f && Ke())
      for (const v in f) {
        const S = f[v], L = Array.from(y.querySelectorAll("[" + v + "]"));
        y.matches && y.matches("[" + v + "]") && L.push(y);
        for (let I = 0; I < L.length; I++) {
          const M = L[I];
          kt(M) && Gr(S, M.getAttribute(v), v, a, M);
        }
      }
    s && s(y);
  }
  const m = [];
  if (t.indexOf("[") !== -1) {
    const x = /\[([\w-]+)/g;
    let y;
    for (; (y = x.exec(t)) !== null; )
      m.push(y[1]);
  } else
    m.push(t);
  Jr({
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
    persist: p
  }), ea();
  const h = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, _ = o.subtreeQuery || (h ? t : "[" + t + "]"), A = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: l,
    query: _
  };
  Fe().push(A), l && _ && Pe().push(A), yn(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = b, window.Ashlar.registerComponent = V, window.Ashlar.observeLifecycle = _e, window.Ashlar.observeAttributes = Wt, window.Ashlar.withoutLifecycle = Kn);
  function T() {
    Yr() > 0 ? pt(function() {
      b(document.body);
    }) : b(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", T) : T(), b;
}
function $e(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    if (!(a === "" || a == null) && (e = !0, !Number.isFinite(Number(a))))
      return "string";
  }
  return e ? "number" : "string";
}
function Qe(t, e, n, a) {
  if (n === "number") {
    const i = parseFloat(t), l = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(l) ? 0 : l);
  }
  const o = t != null ? String(t) : "", d = e != null ? String(e) : "";
  return a ? a.compare(o, d) : o < d ? -1 : o > d ? 1 : 0;
}
function Ht(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const o = $r();
      o && Qr(o, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Ht);
function ra(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, o = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const d = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, l = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let c = 0, f = 0, g = t.queryGen ?? 0, u = { sort: null, filters: {}, search: "" }, p = null, b = 0, m = 0, h = 0, _ = !1;
  function A(S) {
    s.set(S, ++b);
  }
  function T() {
    const S = Math.min(m, c), L = Math.min(h, c);
    if (L <= S) return [S, S];
    const I = Math.min(a, Math.floor(Math.max(0, e - (L - S)) / 2)), M = Math.max(0, S - I), N = Math.min(c, L + I);
    return [M, N];
  }
  function x() {
    return !!(u && (u.search || u.filters && Object.keys(u.filters).length));
  }
  function y() {
    const [S, L] = h > m ? T() : [0, Math.min(e, c)], I = Math.max(e, L - S);
    if (l.size <= I) return;
    const M = Array.from(l.keys()).sort(function(k, E) {
      const w = k >= S && k < L, C = E >= S && E < L;
      return w !== C ? w ? 1 : -1 : (s.get(k) || 0) - (s.get(E) || 0);
    });
    let N = 0;
    for (; l.size > I && N < M.length; )
      l.delete(M[N]), s.delete(M[N]), N++;
  }
  function v(S, L) {
    r.add(S), d(u, S, L);
  }
  return {
    get: function(S) {
      return l.get(S);
    },
    has: function(S) {
      return l.has(S);
    },
    peek: function() {
      return l.size ? l.values().next().value : void 0;
    },
    get logicalTotal() {
      return c;
    },
    get grandTotal() {
      return f;
    },
    get queryGen() {
      return g;
    },
    get size() {
      return l.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(S, L) {
      clearTimeout(p), m = S, h = L;
      for (let w = S; w < L; w++)
        l.has(w) && A(w);
      if (y(), c <= 0) return;
      const [I, M] = T();
      if (M <= I) return;
      const N = Math.floor(I / n), k = Math.floor(Math.max(0, M - 1) / n);
      let E = -1;
      for (let w = N; w <= k; w++) {
        const C = w * n, R = Math.min(n, c - C);
        let D = !1;
        const F = Math.max(C, I), P = Math.min(C + R, M);
        for (let U = F; U < P; U++)
          if (!l.has(U)) {
            D = !0;
            break;
          }
        if (D && !r.has(C)) {
          E = C;
          break;
        }
      }
      E !== -1 && (p = setTimeout(function() {
        v(E, n);
      }, o));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(S) {
      if (S = S || {}, S.queryGen != null && S.queryGen !== g) return !1;
      const L = S.offset || 0, I = S.data || [];
      let M = 0;
      for (let N = 0; N < I.length; N++)
        I[N] != null && M++;
      if (M === 0 && S.filtered > 0)
        return r.delete(L), !1;
      _ && (l.clear(), s.clear(), _ = !1), f = S.total != null ? S.total : f, c = S.filtered != null ? S.filtered : S.data ? S.data.length : c;
      for (let N = 0; N < I.length; N++)
        I[N] != null && (l.set(L + N, I[N]), A(L + N));
      return r.delete(L), y(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(S) {
      S && (u = S), v(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(S) {
      g++, r.clear(), clearTimeout(p), S && (u = S), _ = !0, v(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      g++, r.clear(), clearTimeout(p), _ = !0;
      const S = Math.max(0, Math.floor(m / n) * n);
      v(S, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(S) {
      r.delete(S);
    },
    destroy: function() {
      g++, clearTimeout(p), l.clear(), s.clear(), r.clear();
    },
    configure: function(S) {
      S = S || {};
      let L = !1;
      if (S.windowSize != null && S.windowSize > 0 && S.windowSize !== e) {
        const I = S.windowSize < e;
        e = S.windowSize, I && y(), L = !0;
      }
      S.pageSize != null && S.pageSize > 0 && (n = S.pageSize), S.threshold != null && S.threshold >= 0 && (a = S.threshold), S.fetchDebounce != null && S.fetchDebounce >= 0 && (o = S.fetchDebounce), this.ensure(m, h), L && i();
    },
    setGrandTotal: function(S) {
      S == null || isNaN(S) || S < 0 || (f = S, x() || (c = S), i());
    }
  };
}
const Be = 200, aa = 15;
function bn(t, e, n, a, o = aa, d = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / d), l = Math.min(i, Math.floor(Math.max(0, t) / n)), s = Math.max(0, l - o), r = Math.min(i, s + Math.ceil(e / n) + 2 * o);
  return {
    start: s * d,
    end: Math.min(a, r * d),
    topPadding: s * n,
    bottomPadding: (i - r) * n
  };
}
function ia(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const a = getComputedStyle(n);
    if ((a.overflowY === "auto" || a.overflowY === "scroll") && e.push(n), a.position === "fixed") break;
  }
  return e;
}
function Ue(t, e) {
  const n = ia(t).concat(document.scrollingElement), a = n.map(function(o) {
    return o.scrollTop;
  });
  e(), n.forEach(function(o, d) {
    o.scrollTo({ top: a[d], behavior: "instant" });
  });
}
function sa({ host: t, body: e, from: n = e, onFrame: a, onResize: o }) {
  let d = [], i = [], l = t.offsetWidth, s = !1, r = null;
  const c = new ResizeObserver(f);
  function f() {
    r === null && (r = requestAnimationFrame(u));
  }
  function g() {
    s = !0, f();
  }
  function u() {
    r = null;
    const m = l;
    l = t.offsetWidth, l && ((s || l !== m) && (s = !1, b(), p(), o()), a());
  }
  function p() {
    d = ia(n), d.concat(window).forEach(function(m) {
      m.addEventListener("scroll", f, { passive: !0 });
    }), d.concat(t).forEach(function(m) {
      c.observe(m);
    }), i = d.filter(function(m) {
      return m !== t && t.contains(m);
    }).concat(t).map(function(m) {
      return { el: m, value: m.style.overflowAnchor };
    }), i.forEach(function(m) {
      m.el.style.overflowAnchor = "none";
    });
  }
  function b() {
    d.concat(window).forEach(function(m) {
      m.removeEventListener("scroll", f);
    }), c.disconnect(), i.forEach(function(m) {
      m.el.style.overflowAnchor = m.value;
    });
  }
  return p(), window.addEventListener("resize", g, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const m = d.map(function(A) {
        return { top: A.getBoundingClientRect().top + A.clientTop, height: A.clientHeight };
      });
      m.push({ top: 0, height: window.innerHeight });
      const h = m.reduce(function(A, T) {
        const x = Math.min(A.height, T.height), y = A.top + A.height - x;
        return { top: Math.max(A.top, Math.min(T.top, y)), height: x };
      }), _ = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: h.top - _, height: h.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(m) {
      (d.find(function(_) {
        return _.scrollHeight > _.clientHeight;
      }) || window).scrollBy({ top: m, behavior: "instant" });
    },
    destroy: function() {
      b(), window.removeEventListener("resize", g), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Ei(t, { axis: e = "x", edge: n = "end", onStart: a, onResize: o, onEnd: d }) {
  let i = null, l = null, s = null;
  function r(h) {
    return e === "y" ? h.clientY : h.clientX;
  }
  function c(h) {
    const _ = i.size + i.sign * (h - i.origin);
    return Math.min(i.max, Math.max(i.min, _));
  }
  function f() {
    if (l = null, s === null) return;
    const h = c(s);
    s = null;
    const _ = i.reported === null ? i.size : i.reported;
    h !== _ && (i.reported = h, o(h));
  }
  function g(h) {
    h.pointerId === i.pointerId && (s = r(h), l === null && (l = requestAnimationFrame(f)));
  }
  function u() {
    l !== null && cancelAnimationFrame(l), l = null, s = null, t.removeEventListener("pointermove", g), t.removeEventListener("pointerup", p), t.removeEventListener("pointercancel", b);
  }
  function p(h) {
    if (h.pointerId !== i.pointerId) return;
    (s !== null || r(h) !== i.origin) && (s = r(h)), l !== null && (cancelAnimationFrame(l), l = null), f();
    const _ = i.reported === null ? i.size : i.reported;
    u(), i = null, d && d({ size: _, canceled: !1 });
  }
  function b(h) {
    if (h.pointerId !== i.pointerId) return;
    const _ = i.size;
    u(), i = null, d && d({ size: _, canceled: !0 });
  }
  function m(h) {
    if (i || h.button !== 0) return;
    const _ = a();
    if (!_) return;
    h.preventDefault(), t.setPointerCapture(h.pointerId);
    const A = e === "x" && getComputedStyle(t).direction === "rtl";
    i = {
      pointerId: h.pointerId,
      origin: r(h),
      sign: n === "end" !== A ? 1 : -1,
      size: _.size,
      min: _.min,
      max: _.max,
      reported: null
    }, t.addEventListener("pointermove", g), t.addEventListener("pointerup", p), t.addEventListener("pointercancel", b);
  }
  return t.addEventListener("pointerdown", m), {
    // Silent: no callback runs after destroy.
    destroy: function() {
      t.removeEventListener("pointerdown", m), i && (t.hasPointerCapture(i.pointerId) && t.releasePointerCapture(i.pointerId), u(), i = null);
    }
  };
}
function oa(t) {
  return (t || "").replace(/^#/, "");
}
function Ft(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = oa(e);
  if (!a) return n;
  const o = a.split("&");
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (!i) continue;
    const l = i.indexOf(":"), s = l > -1 ? i.slice(0, l) : i, r = l > -1 ? i.slice(l + 1) : "";
    if (s)
      try {
        n[s] = decodeURIComponent(r);
      } catch {
        n[s] = r;
      }
  }
  return n;
}
function ct(t) {
  if (!t) return null;
  const e = Ft();
  return t in e ? e[t] : null;
}
function gt(t, e) {
  if (!t) return;
  const n = Ft();
  e == null ? delete n[t] : n[t] = String(e);
  const o = Object.keys(n).map(function(d) {
    const i = n[d];
    return i === "" ? d : d + ":" + encodeURIComponent(i);
  }).join("&");
  oa(location.hash) !== o && (location.hash = o);
}
function jn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function Lt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function la(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function wn(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function ca(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function vn(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), o = a ? a.split(",").map(function(d) {
    try {
      return decodeURIComponent(d);
    } catch {
      return d;
    }
  }).filter(Boolean) : [];
  return { key: n, values: o };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = Ft, window.Ashlar.hashGet = ct, window.Ashlar.hashSet = gt, window.Ashlar.hashLinkClick = jn, window.Ashlar.resolveHashNamespace = Lt, window.Ashlar.hashSortEncode = la, window.Ashlar.hashSortDecode = wn, window.Ashlar.hashFilterEncode = ca, window.Ashlar.hashFilterDecode = vn);
function Si(t) {
  return (t || "").replace(/^\?/, "");
}
function An(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = Si(e);
  if (!a) return n;
  const o = new URLSearchParams(a);
  for (const [d, i] of o.entries())
    n[d] = i;
  return n;
}
function Tt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function fe(t, e) {
  if (!t || typeof window > "u") return;
  const n = new URL(window.location.href);
  if (e == null || e === "" ? n.searchParams.delete(t) : n.searchParams.set(t, String(e)), n.search === window.location.search) return;
  const a = n.pathname + n.search + n.hash;
  window.history.replaceState(window.history.state, "", a);
}
function Pt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "_" + e : a : e || null;
}
function da(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function En(t, e) {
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
function ua(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Sn(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = An, window.Ashlar.queryGet = Tt, window.Ashlar.querySet = fe, window.Ashlar.resolveQueryParam = Pt, window.Ashlar.querySortEncode = da, window.Ashlar.querySortDecode = En, window.Ashlar.queryFilterEncode = ua, window.Ashlar.queryFilterDecode = Sn);
function He(t, e, n, a) {
  const o = typeof a == "number" ? a : 4, d = window.innerWidth, i = window.innerHeight, l = e.width, s = e.height, r = (n || "bottom").split("-"), c = r[0], f = r[1] === "start" || r[1] === "end" ? r[1] : "center", g = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, u = g[c] || g.bottom;
  function p(A) {
    return A === "top" || A === "bottom" ? f === "start" ? t.left : f === "end" ? t.right - l : t.left + (t.width - l) / 2 : f === "start" ? t.top : f === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function b(A) {
    let T, x, y = !0;
    return A === "top" ? (T = t.top - o - s, x = p(A), T < 0 && (y = !1)) : A === "bottom" ? (T = t.bottom + o, x = p(A), T + s > i && (y = !1)) : A === "left" ? (T = p(A), x = t.left - o - l, x < 0 && (y = !1)) : (T = p(A), x = t.right + o, x + l > d && (y = !1)), { top: T, left: x, side: A, fits: y };
  }
  let m = null;
  for (let A = 0; A < u.length; A++) {
    const T = b(u[A]);
    if (T.fits) {
      m = T;
      break;
    }
  }
  m || (m = b(u[0]));
  let h = m.top, _ = m.left;
  return l >= d ? _ = 0 : (_ < 0 && (_ = 0), _ + l > d && (_ = d - l)), s >= i ? h = 0 : (h < 0 && (h = 0), h + s > i && (h = i - s)), { top: h, left: _, placement: m.side };
}
function Tn(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, o = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const d = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = o, { width: d, height: i };
}
let de = null;
const Ti = "ashlar:storage-salt:v1", or = 32768;
function lr(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += or)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + or, n))
    );
  return btoa(e);
}
function cr(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let o = 0; o < n; o++)
    a[o] = e.charCodeAt(o);
  return a;
}
function ha(t, e) {
  let n = de, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function ki(t, e = {}) {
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
  const o = e.salt || Ti, d = typeof o == "string" ? a.encode(o) : o, i = e.iterations || 1e5, l = await crypto.subtle.importKey(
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
    l,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function dr(t, e = {}) {
  if (!t) {
    de = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    de = await ki(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), de = null, n;
  }
}
function Ee() {
  return de;
}
async function Ci(t, e, n) {
  const { key: a } = ha(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const o = new TextEncoder(), d = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), l = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: d },
      a,
      o.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: lr(d),
      data: lr(new Uint8Array(l))
    };
  } catch (o) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", o), new Error("[ashlar-crypto] Encryption failed: " + (o && o.message ? o.message : String(o)));
  }
}
async function Li(t, e, n) {
  const { key: a, options: o } = ha(e), d = o.silent === !0;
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
    const i = new TextDecoder(), l = cr(t.iv), s = cr(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: l },
      a,
      s
    ), c = i.decode(r);
    try {
      return JSON.parse(c);
    } catch {
      return c;
    }
  } catch (i) {
    if (d)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", i), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (i && i.message ? i.message : String(i)));
  }
}
function yt() {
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
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = yt);
function fa(t, e = 100, n = 0) {
  const a = parseFloat(String(t)) || 0, o = parseFloat(String(e)) || 100, d = parseFloat(String(n)) || 0, i = Math.max(d, Math.min(a, o)), l = o - d;
  let s = 0;
  return l > 0 && (s = (i - d) / l * 100), s = Math.max(0, Math.min(100, s)), {
    value: a,
    min: d,
    max: o,
    clampedValue: i,
    percentage: s
  };
}
function te() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function st(t) {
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
      const d = +a[1], i = +a[2], l = +a[3], s = new Date(d, i - 1, l);
      return s.getFullYear() !== d || s.getMonth() !== i - 1 || s.getDate() !== l ? null : s;
    }
    const o = new Date(n);
    return isNaN(o.getTime()) ? null : o;
  }
  return null;
}
function Gt(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), a = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + a;
}
const St = {};
function pe(t) {
  const e = t || "default";
  if (!St[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), a = n.formatToParts(1234.5);
    let o = "", d = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (o = a[i].value), a[i].type === "decimal" && (d = a[i].value);
    St[e] = { groupSep: o, decimalSep: d, fmt: n };
  }
  return St[e];
}
function Vn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function xi(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = pe(e), o = Vn(n, a.groupSep, a.decimalSep);
  if (o === "" || o === "-") return NaN;
  const d = parseFloat(o);
  return isNaN(d) ? NaN : d;
}
function ot(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", o = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, d = n.userDecimals != null ? n.userDecimals : null;
  if (o !== null) {
    const i = a + "|max:" + o;
    return St[i] || (St[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: o
    })), St[i].format(t);
  }
  if (d !== null && d > 0) {
    const i = a + "|exact:" + d;
    return St[i] || (St[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: d,
      maximumFractionDigits: d
    })), St[i].format(t);
  }
  return pe(e).fmt.format(t);
}
function oe(t) {
  return String(t || "").trim().toLowerCase();
}
function kn(t) {
  const e = oe(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Ii(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function pa(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (n.indexOf(e[a]) === -1) return !1;
  return !0;
}
function Ri(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
const qi = /^(.+)\[(min|max)\]$/;
function Xe(t) {
  if (typeof t != "string") return null;
  const e = qi.exec(t);
  return e ? { field: e[1], bound: e[2] } : null;
}
function Ye(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  if (Array.isArray(t)) return t.some((a) => Ye(a, e));
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Di(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Oi(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function Mi(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Ni(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function a(i, l) {
    l = l || {};
    const s = Di(i), r = Oi(i, l), c = Mi(s, r);
    Ni(r) && e.has(c) && (e.get(c).abort(), e.delete(c));
    const f = new AbortController(), g = l.signal;
    let u = null;
    g && (g.aborted ? f.abort(g.reason) : (u = function() {
      f.abort(g.reason);
    }, g.addEventListener("abort", u, { once: !0 })));
    const p = Object.assign({}, l, { signal: f.signal });
    return e.set(c, f), t(i, p).finally(function() {
      g && u && g.removeEventListener("abort", u), e.get(c) === f && e.delete(c);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function o(i) {
    if (!i.detail || !i.detail.url) return;
    const l = i.target, s = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const c = new AbortController(), f = i.detail.signal;
    let g = null;
    f && (f.aborted ? c.abort(f.reason) : (g = function() {
      c.abort(f.reason);
    }, f.addEventListener("abort", g, { once: !0 }))), r && n.set(r, c);
    const u = { method: s, signal: c.signal };
    i.detail.body !== void 0 && (u.body = i.detail.body), window.fetch(i.detail.url, u).then(function(p) {
      f && g && f.removeEventListener("abort", g), r && n.get(r) === c && n.delete(r), q(l, "ashlar-http:response", {
        ok: p.ok,
        status: p.status,
        response: p
      });
    }).catch(function(p) {
      f && g && f.removeEventListener("abort", g), r && n.get(r) === c && n.delete(r), !(p && p.name === "AbortError") && q(l, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: p
      });
    });
  }
  function d(i) {
    const l = i.detail || {};
    l.all ? window.Ashlar.http.cancelAll() : l.key ? window.Ashlar.http.cancelByKey(l.key) : l.url && window.Ashlar.http.cancel(l.url);
  }
  document.addEventListener("ashlar-http:request", o), document.addEventListener("ashlar-http:cancel", d), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(i) {
      let l = !1;
      return e.forEach(function(s, r) {
        r.endsWith(" " + i) && (s.abort(), e.delete(r), l = !0);
      }), l;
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
      return e.forEach(function(l, s) {
        const r = s.indexOf(" ");
        i.push({ method: s.slice(0, r), url: s.slice(r + 1) });
      }), n.forEach(function(l, s) {
        i.push({ key: s });
      }), i;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", o), document.removeEventListener("ashlar-http:cancel", d), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: Z, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = et(n), o = /* @__PURE__ */ new Map();
  function d(i) {
    if (this.dom = i, tt(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    bi(), this._held = !0;
    const l = this, s = this.url;
    let r = o.get(s);
    return r || (r = fetch(s).then(function(c) {
      if (!c.ok)
        throw new Error("HTTP error! status: " + c.status);
      return c.text();
    }).catch(function(c) {
      throw o.delete(s), c;
    }), o.set(s, r)), r.then(function(c) {
      if (l._destroyed) return;
      const f = document.createElement("template");
      f.innerHTML = c, l.dom.content.appendChild(f.content), q(l.dom, "ashlar-include:loaded", { target: l.dom, url: l.url }), l._held && (l._held = !1, nn());
    }).catch(function(c) {
      l._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + l.url + ":", c), q(l.dom, "ashlar-include:error", { target: l.dom, url: l.url, error: c }), l._held && (l._held = !1, nn()));
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, nn()), delete this.dom[e]);
  }, V(t, e, d, "ashlar-include", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-form", e = "ashlarForm";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-form": { type: "marker", description: "Identifies the form element as an enhanced ashlar-form" },
    "data-ashlar-form-action-edit": { prop: "_actionEdit", type: "string", read: Z, fallback: "", description: "URL template or endpoint used when editing an existing record" },
    "data-ashlar-form-action-method": { prop: "_actionMethod", type: "enum", values: ["PUT", "POST", "PATCH"], fallback: "PUT", description: "HTTP method used when submitting edit action" }
  }, a = et(n);
  function o(i) {
    const l = i.target && i.target[e];
    !l || i.defaultPrevented || (l._applyActionMode(null), l._hiddens.forEach(function(s, r) {
      r.form === l.dom ? r.value = s : l._hiddens.delete(r);
    }));
  }
  function d(i) {
    this.dom = i, tt(this, i, a), this._baseAction = i.getAttribute("action") || "", this._hiddens = /* @__PURE__ */ new Map();
    const l = this;
    return this._onLnFill = function(s) {
      s.target === l.dom && (s.detail ? (l.fill(s.detail), l._applyActionMode(s.detail)) : l.dom.reset());
    }, i.addEventListener("ashlar-fill", this._onLnFill), this;
  }
  d.prototype.fill = function(i) {
    if (i && typeof i == "object") {
      const s = this.dom.elements;
      for (let r = 0; r < s.length; r++) {
        const c = s[r];
        if (c.type === "hidden" && c.name !== "_method" && !Object.prototype.hasOwnProperty.call(c, "value") && !this._hiddens.has(c)) {
          const f = c.getAttribute("data-ashlar-fill-as") || c.name;
          f && f in i && this._hiddens.set(c, c.value);
        }
      }
    }
    const l = Fn(this.dom, i);
    for (let s = 0; s < l.length; s++) {
      const r = l[s], c = r.tagName === "SELECT" || r.type === "checkbox" || r.type === "radio";
      r.dispatchEvent(new Event(c ? "change" : "input", { bubbles: !0 }));
    }
  }, d.prototype.reset = function() {
    this.dom.reset();
  }, d.prototype._ensureMethodInput = function() {
    let i = this.dom.querySelector('input[name="_method"]');
    return i || (i = document.createElement("input"), i.type = "hidden", i.name = "_method", i.value = "", this.dom.appendChild(i)), i;
  }, d.prototype._applyActionMode = function(i) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const l = i && i.id != null && i.id !== "" ? i.id : null, s = this._ensureMethodInput();
    if (l !== null) {
      const r = this._actionEdit;
      r ? this.dom.setAttribute("action", r.replace(":id", encodeURIComponent(l))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(l)), s.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), s.value = "";
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this._hiddens.clear(), delete this.dom[e]);
  }, typeof document < "u" && document.addEventListener("reset", o), V(t, e, d, "ashlar-form", {
    attributes: n
  });
})();
const ur = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function hr(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Fi(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Pi(t, e) {
  const n = [];
  if (t) {
    const a = Object.keys(ur);
    for (let o = 0; o < a.length; o++) {
      const d = a[o], i = ur[d];
      t[i] && n.push(d);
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
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", o = "ashlar-validate-valid", d = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  }, l = /* @__PURE__ */ new WeakSet();
  let s = null, r = null;
  function c(_, A) {
    const T = [];
    for (const x of Array.from(_.elements)) {
      if (x.form !== _) continue;
      const y = x[e] || (x.hasAttribute(t) ? new h(x, !0) : null);
      y && (y._touched = !0, y.validate(), T.push(x));
    }
    for (const x of T) {
      const y = x[e];
      y && x.form === _ && !y.isValid && A.indexOf(x) === -1 && A.push(x);
    }
  }
  function f(_) {
    const A = _.target;
    if (!A || !A.elements) return;
    let T = !1;
    for (const I of A.elements)
      I.form === A && (I[e] || I.hasAttribute(t) && new h(I, !0)) && (T = !0);
    if (!T) return;
    const x = { invalidFields: [] }, y = s, v = r;
    s = A, r = x;
    try {
      q(A, "ashlar-validate:request-validate", x);
    } finally {
      s = y, r = v;
    }
    const S = x.invalidFields;
    c(A, S);
    const L = new Set(S.filter((I) => I && I.isConnected));
    S.length = 0;
    for (const I of L) S.push(I);
    S.length !== 0 && (_.preventDefault(), S.sort(Pr), typeof S[0].focus == "function" && S[0].focus());
  }
  function g(_) {
    const A = _.target;
    if (!A || !A.elements || _.detail && _.detail === r) return;
    const T = _.detail && Array.isArray(_.detail.invalidFields) ? _.detail.invalidFields : [];
    c(A, T);
  }
  function u(_) {
    const A = _.target;
    if (_.defaultPrevented || !A || !A.elements) return;
    const T = A.elements;
    for (let x = 0; x < T.length; x++) {
      const y = T[x][e];
      y && T[x].form === A && y.reset();
    }
  }
  function p(_) {
    if (!_ || !_.elements) return;
    const A = l.has(_);
    if (_.hasAttribute("novalidate") && !A) return;
    let T = !1;
    for (const x of _.elements)
      if (x.form === _ && x[e]) {
        T = !0;
        break;
      }
    T && !A ? (_.setAttribute("novalidate", ""), l.add(_)) : !T && A && (_.removeAttribute("novalidate"), l.delete(_));
  }
  function b(_, A) {
    _ && p(_), A && A !== _ && p(A);
    const T = typeof document < "u" && document.forms;
    if (T)
      for (const x of T) x !== _ && x !== A && p(x);
  }
  function m(_) {
    const A = _[e];
    if (!A) return;
    A._errorItems = void 0;
    const T = A._form;
    A._form = _.form || null, b(T, A._form);
  }
  function h(_, A) {
    if (_[e]) return _[e];
    _[e] = this, this.dom = _, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set(), this._form = _.form || null;
    const T = this, x = _.tagName, y = _.type, v = x === "SELECT" || y === "checkbox" || y === "radio";
    return this._onInput = function() {
      T._touched = !0, T.validate();
    }, this._onChange = function() {
      T._touched = !0, T.validate();
    }, this._onSetCustom = function(S) {
      const L = S.detail && S.detail.error;
      if (!L) return;
      T._customErrors.add(L), T._touched = !0;
      const I = T._getErrorItems();
      if (I)
        for (let M = 0; M < I.length; M++)
          I[M].key === L && I[M].el.classList.remove("hidden");
      _.classList.remove(o), _.classList.add(d), _.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(S) {
      const L = S.detail && S.detail.error, I = T._getErrorItems();
      if (L) {
        if (T._customErrors.delete(L), I)
          for (let M = 0; M < I.length; M++)
            I[M].key === L && I[M].el.classList.add("hidden");
      } else {
        if (I)
          for (let M = 0; M < I.length; M++)
            T._customErrors.has(I[M].key) && I[M].el.classList.add("hidden");
        T._customErrors.clear();
      }
      T._touched && (!s || _.form !== s) && T.validate();
    }, v || _.addEventListener("input", this._onInput), _.addEventListener("change", this._onChange), _.addEventListener("ashlar-validate:set-custom", this._onSetCustom), _.addEventListener("ashlar-validate:clear-custom", this._onClearCustom), p(this._form), !A && Fi(_) && (this._touched = !0, this.validate()), this;
  }
  h.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const _ = this.dom.closest(":has(> [" + n + "])");
    if (_) {
      const A = _.querySelector("[" + n + "]");
      if (A) {
        const T = A.querySelectorAll("[" + a + "]");
        this._errorItems = [];
        for (let x = 0; x < T.length; x++)
          this._errorItems.push({
            el: T[x],
            key: T[x].getAttribute(a)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, h.prototype.validate = function() {
    const _ = this.dom, A = _.validity, T = hr(A, this._customErrors.size), x = Pi(A, this._customErrors), y = this._getErrorItems();
    if (y)
      for (let L = 0; L < y.length; L++) {
        const I = !x.includes(y[L].key);
        y[L].el.classList.contains("hidden") !== I && y[L].el.classList.toggle("hidden", I);
      }
    _.classList.contains(o) !== T && _.classList.toggle(o, T), _.classList.contains(d) === T && _.classList.toggle(d, !T);
    const v = T ? "false" : "true";
    return _.getAttribute("aria-invalid") !== v && _.setAttribute("aria-invalid", v), q(_, T ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: _, field: _.name, errors: x }), T;
  }, h.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(o) && this.dom.classList.remove(o), this.dom.classList.contains(d) && this.dom.classList.remove(d), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const _ = this._getErrorItems();
    if (_)
      for (let A = 0; A < _.length; A++)
        _[A].el.classList.contains("hidden") || _[A].el.classList.add("hidden");
  }, Object.defineProperty(h.prototype, "isValid", {
    get: function() {
      return hr(this.dom.validity, this._customErrors.size);
    }
  }), h.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const _ = this._form, A = this.dom.form;
    this._form = null, this.dom.classList.remove(o, d), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e], b(_, A);
  }, typeof document < "u" && (document.addEventListener("submit", f, !0), document.addEventListener("ashlar-validate:request-validate", g), document.addEventListener("reset", u), _e({ query: "form", onInit: b, onDestroy: b }), Wt(["id"], function(_) {
    _.tagName === "FORM" && b(_);
  })), V(t, e, h, "ashlar-validate", {
    attributes: i,
    extraAttributes: ["form"],
    onAttributeChange: m,
    onInit: m
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let o = null;
  const d = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(p) {
    return this.dom = p, l(p), this;
  }
  i.prototype.destroy = function() {
    c(this.dom);
  };
  function l(p) {
    const b = g(p);
    s(b.links), r(b.forms);
  }
  function s(p) {
    for (const b of p) {
      if (b[e + "Trigger"] || b.hostname && b.hostname !== window.location.hostname) continue;
      const m = b.getAttribute("href");
      if (m && m.includes("#")) continue;
      const h = function(_) {
        if (!Fr(_, b)) return;
        const A = _.target.closest(a);
        if (A && A !== b && b.contains(A)) return;
        _.preventDefault();
        const T = b.getAttribute("href");
        T && f("GET", T, null, b);
      };
      b.addEventListener("click", h), b[e + "Trigger"] = h;
    }
  }
  function r(p) {
    for (const b of p) {
      if (b[e + "Trigger"]) continue;
      if (b.hasAttribute(n)) {
        b[e + "ScopeWarned"] || (b[e + "ScopeWarned"] = !0, j("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const m = function(h) {
        if (h.defaultPrevented) return;
        h.preventDefault();
        const _ = b.method.toUpperCase(), A = b.action, T = new FormData(b);
        for (const x of b.querySelectorAll('button, input[type="submit"]'))
          x.disabled = !0;
        f(_, A, T, b, function() {
          for (const x of b.querySelectorAll('button, input[type="submit"]'))
            x.disabled = !1;
        });
      };
      b.addEventListener("submit", m), b[e + "Trigger"] = m;
    }
  }
  function c(p) {
    if (!p[e]) return;
    const b = g(p);
    for (const m of b.links)
      m[e + "Trigger"] && (m.removeEventListener("click", m[e + "Trigger"]), delete m[e + "Trigger"]);
    for (const m of b.forms)
      m[e + "Trigger"] && (m.removeEventListener("submit", m[e + "Trigger"]), delete m[e + "Trigger"]);
    delete p[e];
  }
  function f(p, b, m, h, _) {
    if (Y(h, "ashlar-ajax:before-start", { method: p, url: b }).defaultPrevented) return;
    p === "GET" && o && o(), q(h, "ashlar-ajax:start", { method: p, url: b }), h.classList.add("ashlar-ajax--loading");
    const T = document.createElement("span");
    T.className = "ashlar-ajax-spinner", h.appendChild(T);
    function x() {
      h.classList.remove("ashlar-ajax--loading");
      const M = h.querySelector(".ashlar-ajax-spinner");
      M && M.remove(), _ && _();
    }
    let y = b;
    const v = document.querySelector('meta[name="csrf-token"]'), S = v ? v.getAttribute("content") : null;
    m instanceof FormData && S && m.append("_token", S);
    const L = {
      method: p,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (S && (L.headers["X-CSRF-TOKEN"] = S), p === "GET" && m) {
      const M = new URLSearchParams(m);
      y = b + (b.includes("?") ? "&" : "?") + M.toString();
    } else p !== "GET" && m && (L.body = m);
    let I = null;
    if (p === "GET") {
      const M = new AbortController();
      L.signal = M.signal, I = function() {
        o = null, M.abort(), x(), q(h, "ashlar-ajax:aborted", { method: p, url: y });
      }, o = I;
    }
    fetch(y, L).then(function(M) {
      const N = M.ok, k = M.status;
      return M.text().then(function(E) {
        let w = null, C = null;
        if (E && E.trim())
          try {
            w = JSON.parse(E);
          } catch (R) {
            C = R;
          }
        return { ok: N, status: k, data: w, parseError: C };
      });
    }).then(function(M) {
      I && o === I && (o = null);
      const N = M.status, k = M.data, E = M.parseError;
      if (M.ok && !E) {
        if (k && k.title && (document.title = k.title), k && k.content)
          for (const w in k.content) {
            const C = document.getElementById(w);
            C && (C.innerHTML = k.content[w]);
          }
        if (h.tagName === "A") {
          const w = h.getAttribute("href");
          w && window.history.pushState({ ajax: !0 }, "", w);
        } else h.tagName === "FORM" && h.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", y);
        q(h, "ashlar-ajax:success", { method: p, url: y, data: k });
      } else
        q(h, "ashlar-ajax:error", {
          method: p,
          url: y,
          status: N,
          data: k,
          error: E || null
        });
      x(), q(h, "ashlar-ajax:complete", { method: p, url: y });
    }).catch(function(M) {
      M && M.name === "AbortError" || (I && o === I && (o = null), q(h, "ashlar-ajax:error", { method: p, url: y, status: 0, data: null, error: M }), x(), q(h, "ashlar-ajax:complete", { method: p, url: y }));
    });
  }
  function g(p) {
    const b = { links: [], forms: [] };
    return p.tagName === "A" && p.getAttribute(t) !== "false" ? b.links.push(p) : p.tagName === "FORM" && p.getAttribute(t) !== "false" ? b.forms.push(p) : (b.links = Array.from(p.querySelectorAll('a:not([data-ashlar-ajax="false"])')), b.forms = Array.from(p.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), b;
  }
  const u = V(t, e, i, "ashlar-ajax", {
    attributes: d,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(p, b) {
      if (p.getAttribute(t) !== "false")
        for (const m of b.addedNodes)
          m.nodeType === 1 && l(m);
    }
  });
  u.destroy = c;
})();
function Bi(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const o = n ? !a : !t.some((r) => r.match), d = [], i = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const c = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !c && r.targetEl && d.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || i.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  i.sort((r, c) => r.regionKey === "__primary__" ? -1 : c.regionKey === "__primary__" ? 1 : 0);
  const s = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: o, clears: d, swaps: i, owner: s };
}
function ue(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Ui(t, e) {
  const n = ue(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function ma(t, e) {
  const n = ue(e);
  if (!n) return t || "/";
  const a = t || "/", o = a.indexOf("#"), d = o !== -1 ? a.slice(0, o) : a, i = o !== -1 ? a.slice(o) : "", l = d.indexOf("?"), s = l !== -1 ? d.slice(0, l) : d, r = l !== -1 ? d.slice(l) : "";
  let c;
  if (s === n)
    c = n + "/";
  else if (s.startsWith(n + "/"))
    c = s;
  else {
    const f = s.startsWith("/") ? s : "/" + s;
    c = f === "/" ? n + "/" : n + f;
  }
  return c + r + i;
}
function ga(t, e) {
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
    const o = new URL(n, e);
    return o.origin === "null" || o.protocol !== "http:" && o.protocol !== "https:" ? { ok: !1, reason: "unsafe" } : o.origin !== e ? { ok: !1, reason: "cross-origin" } : { ok: !0, relativeUrl: o.pathname + o.search + o.hash };
  } catch {
    return { ok: !1, reason: "unsafe" };
  }
}
function Cn() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return ue(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return ue(n.pathname);
    } catch {
      return ue(e.getAttribute("href"));
    }
  return "";
}
const _a = {
  navigate: function(t) {
    me(t, { historyAction: "push" });
  },
  replace: function(t) {
    me(t, { historyAction: "replace" });
  },
  base: function() {
    return Cn();
  },
  toUrl: function(t) {
    return ma(t, Cn());
  },
  current: function() {
    return ze === null ? null : {
      path: ze,
      fullPath: wa,
      base: va,
      params: Aa,
      query: Ea,
      route: Sa,
      regions: ba
    };
  }
}, Gn = "data-ashlar-route", ya = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = _a);
function rn(t) {
  xa(t), La(t), wt.size > 0 && Ca();
}
const Hi = {
  "data-ashlar-route": { effect: rn, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: rn, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: rn, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, wt = /* @__PURE__ */ new Map(), an = /* @__PURE__ */ new WeakMap();
let ba = /* @__PURE__ */ new Map(), fr = !1, ze = null, wa = null, va = "", Aa = {}, Ea = {}, Sa = null, Ln = !1;
function pr(t, e, n) {
  Ln ? queueMicrotask(function() {
    q(t, e, n);
  }) : q(t, e, n);
}
function $n(t) {
  try {
    const l = new URL(t, window.location.origin);
    t = l.pathname + l.search + l.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const o = {};
  if (a) {
    const l = new URLSearchParams(a);
    for (const [s, r] of l.entries())
      o[s] = r;
  }
  const d = Cn();
  return { path: Ui(n, d), query: o, base: d };
}
function Ta(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, o = Math.max(n.length, a.length);
  for (let d = 0; d < o; d++) {
    const i = n[d], l = a[d];
    if (i === void 0) return 1;
    if (l === void 0) return -1;
    if (i === "*") return 1;
    if (l === "*") return -1;
    const s = i.startsWith(":"), r = l.startsWith(":");
    if (s && !r) return 1;
    if (!s && r) return -1;
  }
  return 0;
}
function ka(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const o = a.segments, d = {};
    let i = !0;
    if (!(n.length > o.length && o[o.length - 1] !== "*")) {
      for (let l = 0; l < o.length; l++) {
        const s = o[l], r = n[l];
        if (s === "*") {
          d.wildcard = n.slice(l).join("/");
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
      if (i && (o.indexOf("*") !== -1 || n.length <= o.length))
        return { route: a, params: d };
    }
  }
  return null;
}
function xn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const o = document.getElementById(t);
    return !o && n && j(`[ashlar-router] Explicit target element #${t} not found in DOM`), o;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && j("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function mr(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const o of n)
    for (const d of Object.keys(o))
      if (d.startsWith("ashlar") && o[d] && typeof o[d].destroy == "function")
        try {
          o[d].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${d} on element:`, o, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const o of a) {
    const d = o.ashlarPopover;
    if (d && d.trigger && t.contains(d.trigger))
      try {
        d.destroy();
      } catch (i) {
        console.error("[ashlar-router] Error destroying open popover:", i);
      }
  }
}
function me(t, e = {}) {
  if (typeof t != "string" || !zt(t, "href")) {
    j("[ashlar-router] Refusing unsafe navigation URL:", t);
    return;
  }
  const n = typeof window < "u" && window.location ? window.location.origin : "", a = ga(t, n);
  if (!a.ok) {
    const h = a.reason === "cross-origin" ? "cross-origin" : a.reason === "non-http" ? "non-HTTP" : "unsafe";
    j(`[ashlar-router] Refusing ${h} navigation URL:`, t);
    return;
  }
  const { path: o, query: d, base: i } = $n(a.relativeUrl), l = ma(a.relativeUrl, i), s = /* @__PURE__ */ new Map();
  for (const [h, _] of wt)
    s.set(h, ka(o, _.sorted));
  const r = s.get("__primary__") || null, c = xn("__primary__", { warn: !!r }), f = wt.has("__primary__"), g = [];
  for (const [h, _] of s) {
    const A = h === "__primary__" ? c : xn(h, { warn: !1 }), T = !A && !!(r && r.route && r.route.templateNode && r.route.templateNode.content && r.route.templateNode.content.querySelector("#" + CSS.escape(h)));
    !A && !T && _ && j(`[ashlar-router] Explicit target element #${h} not found in DOM`), g.push({
      regionKey: h,
      match: _,
      targetEl: A,
      isPending: T,
      hasKeep: !!A && A.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!A && A.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!A && A.children.length > 0,
      mountedTemplate: A && an.get(A) || null
    });
  }
  const u = Bi(g, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: f,
    primaryMatch: r
  });
  if (u.notFound) {
    pr(document.body, "ashlar-router:not-found", { path: o });
    return;
  }
  if (Y(c || document.body, "ashlar-router:before-navigate", {
    from: ze,
    to: l,
    path: o,
    params: r ? r.params : {},
    query: d
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", l) : e.historyAction === "replace" && window.history.replaceState(null, "", l);
  const b = function() {
    for (const h of u.clears)
      mr(h.targetEl), h.targetEl.replaceChildren(), an.delete(h.targetEl);
    for (const h of u.swaps) {
      if ((h.isPending || !h.targetEl || !document.contains(h.targetEl)) && (h.targetEl = h.regionKey === "__primary__" ? c : document.getElementById(h.regionKey)), !h.targetEl) {
        j(`[ashlar-router] Target element #${h.regionKey} could not be resolved`);
        continue;
      }
      if (h.skipMount || (mr(h.targetEl), h.targetEl.replaceChildren(h.match.route.templateNode.content.cloneNode(!0))), an.set(h.targetEl, h.match.route.templateNode), u.owner && h.regionKey === u.owner.regionKey) {
        if (h.match.route.title) {
          let _ = h.match.route.title;
          if (h.match.params)
            for (const [A, T] of Object.entries(h.match.params))
              _ = _.replace(new RegExp("\\{\\{\\s*" + A + "\\s*\\}\\}", "g"), T);
          document.title = _;
        }
        if (!e.isHydration) {
          h.targetEl.hasAttribute("tabindex") || h.targetEl.setAttribute("tabindex", "-1");
          const _ = h.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          _ ? (_.setAttribute("tabindex", "-1"), _.focus()) : h.targetEl.focus(), h.regionKey === "__primary__" && h.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      pr(h.targetEl, "ashlar-router:navigated", {
        path: o,
        fullPath: l,
        base: i,
        params: h.match.params,
        query: d,
        route: h.match.route,
        target: h.targetEl,
        region: h.regionKey,
        isHydration: !!e.isHydration
      });
    }
    ze = o, wa = l, va = i, Ea = d, Sa = r ? r.route : null, Aa = r ? r.params : {}, ba = new Map(
      Array.from(s.entries()).map(([h, _]) => [h, _ ? { route: _.route, params: _.params } : null])
    );
  }, m = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !m ? document.startViewTransition(b) : b();
}
function zi(t) {
  const e = t.target.closest("a");
  if (!e || !Fr(t, e)) return;
  const n = e.getAttribute("href"), a = typeof window < "u" && window.location ? window.location.origin : "", o = ga(n, a);
  if (!o.ok) return;
  const { path: d } = $n(o.relativeUrl);
  for (const i of wt.values())
    if (ka(d, i.sorted)) {
      t.preventDefault(), me(o.relativeUrl, { historyAction: "push" });
      return;
    }
}
function Wi(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let o = 0; o < n.length; o++) {
    const d = n[o];
    if (t[d] !== e[d]) return !1;
  }
  return !0;
}
function Ki() {
  const t = window.location.pathname + window.location.search, e = _a.current();
  if (e && e.path != null) {
    const n = $n(t);
    if (e.path === n.path && Wi(e.query, n.query))
      return;
  }
  me(t, { historyAction: "skip" });
}
function Ca() {
  fr || (fr = !0, vt(function() {
    document.addEventListener("click", zi), window.addEventListener("popstate", Ki), Ln = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    me(t, { historyAction: "replace", isHydration: !0 }), Ln = !1;
  }, "ashlar-router"));
}
function La(t) {
  const e = t.getAttribute(Gn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    j(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const a = n || "__primary__";
  wt.has(a) || wt.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const o = wt.get(a);
  if (o.routes.has(e)) {
    j(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const d = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), l = {
    pattern: e,
    segments: i,
    target: n,
    title: d,
    templateNode: t
  }, s = xn(a);
  s && s.contains(t) && j(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), o.routes.set(e, l), o.sorted = Array.from(o.routes.values()).sort(Ta);
}
function xa(t) {
  const e = t.getAttribute(Gn);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", o = wt.get(a);
  o && (o.routes.delete(e), o.sorted = Array.from(o.routes.values()).sort(Ta), o.routes.size === 0 && wt.delete(a));
}
function Ia(t) {
  return this.dom = t, La(t), this;
}
Ia.prototype.destroy = function() {
  xa(this.dom), delete this.dom[ya];
};
V(Gn, ya, Ia, "ashlar-router", {
  attributes: Hi,
  onInit: function() {
    wt.size > 0 && Ca();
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
      effect: c,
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
  function l() {
    i || (i = function(f) {
      if (Ut(f)) return;
      const g = f.target.closest("[" + n + "]");
      if (!g || Mn(g)) return;
      const u = g.getAttribute(n);
      if (!u) return;
      const p = document.getElementById(u);
      !p || !p[e] || (f.preventDefault(), g.hasAttribute("data-ashlar-modal-mode") ? p.setAttribute("data-ashlar-modal-mode", g.getAttribute("data-ashlar-modal-mode")) : p.hasAttribute("data-ashlar-modal-mode") && p.setAttribute("data-ashlar-modal-mode", "new"), p.setAttribute(t, "open"));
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
      const p = u.target.closest("[" + a + "]");
      p && g.dom.contains(p) && (u.preventDefault(), g.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), d.add(this), l(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), q(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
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
  function c(f) {
    const g = f[e];
    if (!g) return;
    const u = !!g._isNativeClosing;
    g._isNativeClosing = !1;
    const b = f.getAttribute(t) === "open";
    if (b === g.isOpen) {
      b && f.isConnected && !f.open && typeof f.showModal == "function" && f.showModal();
      return;
    }
    if (b) {
      if (Y(f, "ashlar-modal:before-open", { modalId: f.id, target: f }).defaultPrevented) {
        f.setAttribute(t, "close");
        return;
      }
      g.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof f.showModal == "function" && f.showModal();
      const h = f.querySelector("[autofocus]");
      if (h && bt(h))
        h.focus();
      else {
        const _ = f.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), A = Array.prototype.find.call(_, bt);
        if (A) A.focus();
        else {
          const T = f.querySelectorAll("a[href], button:not([disabled])"), x = Array.prototype.find.call(T, bt);
          x && x.focus();
        }
      }
      q(f, "ashlar-modal:open", { modalId: f.id, target: f });
    } else {
      if (!u && Y(f, "ashlar-modal:before-close", { modalId: f.id, target: f }).defaultPrevented) {
        f.setAttribute(t, "open");
        return;
      }
      g.isOpen = !1, f.hasAttribute("data-ashlar-modal-mode") && f.setAttribute("data-ashlar-modal-mode", "new"), typeof f.close == "function" && f.open && f.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), q(f, "ashlar-modal:close", { modalId: f.id, target: f });
    }
  }
  V(t, e, r, "ashlar-modal", {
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
    const c = r.target.closest('a[href^="#"]');
    if (!c) return;
    const f = c.getAttribute("href"), g = Ft(f);
    for (const u in g) {
      const p = document.getElementById(u);
      if (p && p.ashlarModal) {
        if (!jn(r)) return;
        gt(u, g[u]), p.ashlarModal.isOpen || q(p, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && q(r, "ashlar-modal:request-open", {});
  }
  function o(r) {
    if (!r || !r.id || !location.hash) return;
    const c = Ft(location.hash);
    r.id in c && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in Ft(location.hash) && a(r);
    }));
  }
  function d() {
    const r = location.hash;
    if (!r) return;
    const c = Ft(r);
    for (const f in c) {
      const g = document.getElementById(f);
      g && o(g);
    }
  }
  function i(r) {
    const c = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let g = 0; g < c.length; g++) {
      const u = c[g];
      r && r.contains(u) || u.querySelector('[data-ashlar-toggle="open"]') && u.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const f = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let g = 0; g < f.length; g++) {
      const u = f[g];
      r && r.contains(u) || u.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function l() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let c = 0; c < r.length; c++) {
      const f = r[c], g = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(f.id) : f.id;
      (f.classList.contains("app-sidebar") || f.parentElement && f.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + g + '"][data-ashlar-toggle-action="close"]')) && f.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", d), document.addEventListener("ashlar-router:navigated", function(r) {
    d(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && l());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), _e({
    query: "[data-ashlar-modal]",
    onInit: o
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const c = r.target;
    c && c.id && ct(c.id) !== null && gt(c.id, null);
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
    g && g.ashlarModal && (g.id && ct(g.id) !== null && gt(g.id, null), q(g, "ashlar-modal:request-close", {}));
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
    const c = r.detail || {};
    c.message && q(window, "ashlar-toast:enqueue", {
      type: "error",
      title: "",
      message: c.message
    });
  });
  function s(r) {
    return this.dom = r, this;
  }
  s.prototype.destroy = function() {
    delete this.dom[e];
  }, V(t, e, s, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: d
  });
})();
function ji(t, e) {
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
  function n(c) {
    const f = c[e];
    f && (f.isTextElement ? f._initTextElement() : isNaN(f.value) || f._displayFormatted(f.value));
  }
  const a = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), d = /* @__PURE__ */ new Set();
  let i = !1;
  function l() {
    ee(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      d.forEach(function(c) {
        c.isTextElement ? c._formatTextContent() : isNaN(c.value) || c._displayFormatted(c.value);
      });
    }));
  }
  function s(c) {
    if (c[e]) return c[e];
    c[e] = this, this.dom = c;
    const f = this;
    if (d.add(this), l(), c.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(p) {
        p.target === c && (f._animating = !0);
      }, this._onCountDone = function(p) {
        p.target === c && (f._animating = !1, f._formatTextContent());
      }, c.addEventListener("ashlar-count:start", this._onCountStart), c.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const g = document.createElement("input");
    g.type = "hidden", g.name = c.name, c.removeAttribute("name"), c.hasAttribute("data-ashlar-fill-as") && g.setAttribute("data-ashlar-fill-as", c.getAttribute("data-ashlar-fill-as")), c.type = "text", c.setAttribute("inputmode", "decimal"), c.insertAdjacentElement("afterend", g), this._hidden = g, this._formReset = ge(c, function() {
      const p = c.defaultValue;
      if (p !== "") {
        const b = parseFloat(p);
        if (!isNaN(b)) {
          const m = c.getAttribute("data-ashlar-number-decimals");
          f._setHiddenRaw(b), f._setDisplayRaw(ot(b, nt(c), { maxDecimals: m })), c.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
      }
      f._setHiddenRaw(""), f._setDisplayRaw(""), c.dispatchEvent(new Event("input", { bubbles: !0 }));
    }), he(g, o, {
      set: function(p, b) {
        if (f._formReset.cancel(), b(p), p !== "" && !isNaN(parseFloat(p))) {
          const m = f.dom.getAttribute("data-ashlar-number-decimals");
          f._setDisplayRaw(ot(parseFloat(p), nt(f.dom), { maxDecimals: m }));
        } else
          f._setDisplayRaw("");
        f.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), he(c, o, {
      get: function() {
        return o.get.call(c);
      },
      set: function(p) {
        if (f._formReset.cancel(), p === "") {
          f._setDisplayRaw(""), f._setHiddenRaw(""), c.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const b = typeof p == "number" ? p : parseFloat(String(p));
        if (isNaN(b))
          f._setDisplayRaw(String(p)), f._setHiddenRaw("");
        else {
          f._setHiddenRaw(b);
          const m = c.getAttribute("data-ashlar-number-decimals");
          f._setDisplayRaw(ot(b, nt(c), { maxDecimals: m }));
        }
        c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      f._handleInput();
    }, c.addEventListener("input", this._onInput), this._onKeyDown = function(p) {
      if (p.key !== "Backspace") return;
      const b = c.selectionStart, m = c.selectionEnd;
      if (b !== m || b === 0) return;
      const h = pe(nt(c)), _ = o.get.call(c), A = _[b - 1];
      if (A === h.groupSep || /\s/.test(A)) {
        p.preventDefault();
        const T = b - 2 >= 0 ? b - 2 : 0, x = _.slice(0, T) + _.slice(b);
        o.set.call(c, x), c.setSelectionRange(T, T), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, c.addEventListener("keydown", this._onKeyDown), this._onPaste = function(p) {
      p.preventDefault();
      const b = (p.clipboardData || window.clipboardData).getData("text"), m = xi(b, nt(c));
      f.value = isNaN(m) ? NaN : m;
    }, c.addEventListener("paste", this._onPaste);
    const u = c.value;
    if (u !== "") {
      const p = parseFloat(u);
      if (!isNaN(p)) {
        const b = c.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(p), this._setDisplayRaw(ot(p, nt(c), { maxDecimals: b })), c.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return this;
  }
  s.prototype._initTextElement = function() {
    const c = this.dom;
    let f = c.getAttribute("data-ashlar-value"), g = c.getAttribute("data-ashlar-number");
    const u = g !== null && g !== "" && g !== "true", p = this._autoValue && f !== null && f === this._mirrorValue;
    p && (u || c.textContent !== this._formattedText) && (f = null);
    let b = null;
    const m = c.tagName === "DATA" ? c.getAttribute("value") : null;
    f !== null && f !== "" ? b = f : m !== null && m !== "" ? b = m : u ? b = g : b = c.textContent.trim();
    const h = parseFloat(b);
    if (isNaN(h))
      this._rawValue = null;
    else {
      if (this._rawValue = h, !c.hasAttribute("data-ashlar-value") || p) {
        const _ = String(h);
        this._autoValue = !0, this._mirrorValue = _, c.getAttribute("data-ashlar-value") !== _ && c.setAttribute("data-ashlar-value", _);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const c = this.dom.getAttribute("data-ashlar-number-decimals"), f = ot(this._rawValue, nt(this.dom), { maxDecimals: c });
      this._formattedText = f, this.dom.textContent !== f && (this.dom.textContent = f);
    }
  }, s.prototype._handleInput = function() {
    const c = this.dom, f = o.get.call(c);
    if (f === "") {
      this._setHiddenRaw(""), q(c, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (f === "-") {
      this._setHiddenRaw(""), q(c, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const g = c.selectionStart;
    let u = 0;
    for (let L = 0; L < g; L++)
      /[0-9]/.test(f[L]) && u++;
    const p = nt(c), b = pe(p);
    let m = f, h = Vn(f, b.groupSep, b.decimalSep), _ = parseFloat(h);
    if (isNaN(_)) {
      this._setHiddenRaw(""), q(c, "ashlar-number:input", { value: NaN, formatted: f });
      return;
    }
    const A = c.getAttribute("data-ashlar-number-decimals"), T = h.indexOf(".");
    if (A !== null && T !== -1) {
      const L = parseInt(A, 10), I = h.slice(T + 1);
      if (L === 0)
        h = h.slice(0, T), m = m.split(b.decimalSep)[0], _ = parseFloat(h), this._setDisplayRaw(m);
      else if (I.length > L) {
        h = h.slice(0, T + 1 + L);
        const M = m.split(b.decimalSep);
        m = M[0] + b.decimalSep + M[1].slice(0, L), _ = parseFloat(h), this._setDisplayRaw(m);
      }
    }
    const x = c.getAttribute("data-ashlar-number-max");
    if (x !== null && _ > parseFloat(x)) {
      const L = parseFloat(x), I = ot(L, p, { maxDecimals: A });
      this._setDisplayRaw(I), this._setHiddenRaw(L), c.setSelectionRange(I.length, I.length), q(c, "ashlar-number:input", { value: L, formatted: I });
      return;
    }
    if (m.endsWith(b.decimalSep) || b.decimalSep !== "." && m.endsWith(".")) {
      this._setHiddenRaw(_), q(c, "ashlar-number:input", { value: _, formatted: m });
      return;
    }
    const y = h.indexOf(".");
    if (y !== -1 && h.slice(y + 1).endsWith("0")) {
      this._setHiddenRaw(_), q(c, "ashlar-number:input", { value: _, formatted: m });
      return;
    }
    let v;
    if (A !== null)
      v = ot(_, p, { maxDecimals: A });
    else {
      const L = y !== -1 ? h.slice(y + 1).length : 0;
      v = ot(_, p, { userDecimals: L });
    }
    this._setDisplayRaw(v);
    const S = ji(v, u);
    c.setSelectionRange(S, S), this._setHiddenRaw(_), q(c, "ashlar-number:input", { value: _, formatted: v });
  }, s.prototype._setHiddenRaw = function(c) {
    this._hidden && o.set.call(this._hidden, String(c));
  }, s.prototype._setDisplayRaw = function(c) {
    this.isTextElement ? this.dom.textContent = String(c) : o.set.call(this.dom, String(c));
  }, s.prototype._displayFormatted = function(c) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const f = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(ot(c, nt(this.dom), { maxDecimals: f }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const c = o.get.call(this._hidden);
      return c === "" ? NaN : parseFloat(c);
    },
    set: function(c) {
      const f = typeof c == "number" ? c : parseFloat(c);
      if (this.isTextElement) {
        isNaN(f) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = f, this.dom.setAttribute("data-ashlar-value", String(f)), this._formatTextContent());
        return;
      }
      if (this._formReset.cancel(), isNaN(f)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(f);
      const g = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(ot(f, nt(this.dom), { maxDecimals: g })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(s.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : o.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    if (this.dom[e] === this) {
      if (d.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement)
        this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone);
      else {
        this._formReset.dispose(), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste);
        const c = this._hidden ? o.get.call(this._hidden) : "";
        this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove(), this._hidden = null), delete this.dom.value, this.dom.type = "number", this.dom.removeAttribute("inputmode"), this.dom.value = c;
      }
      delete this.dom[e];
    }
  };
  function r(c) {
    const f = c[e];
    !f || !f.isTextElement || f._animating || c.textContent !== f._formattedText && (f._autoValue && c.removeAttribute("data-ashlar-value"), f._initTextElement());
  }
  V(t, e, s, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const In = /^(short|medium|long)(\s+datetime)?$/, Vi = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function Gi(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(In) ? Vi[t.trim()] : null;
}
function ae(t) {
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
    const c = parseInt(a[r], 10);
    if (isNaN(c)) return null;
    o.push(c);
  }
  let d, i, l;
  n === "." ? (d = o[0], i = o[1], l = o[2]) : n === "/" ? (i = o[0], d = o[1], l = o[2]) : a[0].length === 4 ? (l = o[0], i = o[1], d = o[2]) : (d = o[0], i = o[1], l = o[2]), l < 100 && (l += l < 50 ? 2e3 : 1900);
  const s = new Date(l, i - 1, d);
  return s.getFullYear() !== l || s.getMonth() !== i - 1 || s.getDate() !== d ? null : s;
}
function sn(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const o = t.getDate(), d = t.getMonth(), i = t.getFullYear(), l = t.getHours(), s = t.getMinutes();
  let r, c;
  const f = (n || "").toLowerCase().split("-")[0];
  let g = !1;
  try {
    const b = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    g = !!(a && b !== f);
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
    c = a.monthsShort[d];
  else
    try {
      c = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      c = String(d + 1);
    }
  const u = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: c,
    MM: String(d + 1).padStart(2, "0"),
    M: String(d + 1),
    dd: String(o).padStart(2, "0"),
    d: String(o),
    HH: String(l).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(p) {
    return u[p] !== void 0 ? u[p] : p;
  });
}
function Se(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const o = Gi(e);
  if (o)
    try {
      const d = new Intl.DateTimeFormat(n, o), i = (n || "").toLowerCase().split("-")[0], l = d.resolvedOptions().locale.toLowerCase().split("-")[0];
      return a && l !== i ? sn(t, "dd.MM.yyyy", n, a) : d.format(t);
    } catch {
      return sn(t, "dd.MM.yyyy", n, a);
    }
  return sn(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(u) {
    const p = u[e];
    if (p) {
      if (p.isTextElement)
        p._initTextElement();
      else if (p.value) {
        const b = st(p.value);
        b && p._displayFormatted(b);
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
  function d(u, p, b) {
    q(u.dom, "ashlar-date:change", {
      value: p,
      formatted: u.dom.value,
      date: b
    }), u.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function i(u, p, b, m) {
    u._formReset.cancel(), u._setHiddenRaw(p), o.set.call(u._picker, p), u._lastISO = p, m !== void 0 ? (u._isFormatting = !0, u.dom.value = m, u._isFormatting = !1) : b && u._displayFormatted(b), d(u, p, b);
  }
  function l(u) {
    u._formReset.cancel(), u._setHiddenRaw(""), o.set.call(u._picker, ""), u._isFormatting = !0, u.dom.value = "", u._isFormatting = !1, u._lastISO = "", d(u, "", null);
  }
  const s = /* @__PURE__ */ new Set();
  let r = !1;
  function c() {
    ee(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      s.forEach(function(u) {
        if (u.isTextElement)
          u._formatTextContent();
        else if (u.value) {
          const p = st(u.value);
          p && u._displayFormatted(p);
        }
      });
    }));
  }
  function f(u) {
    if (u[e]) return u[e];
    u[e] = this, this.dom = u, this._destroyed = !1;
    const p = this;
    if (s.add(this), c(), u.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const b = u.value, m = u.name, h = u.parentNode;
    if (h) {
      const y = h.querySelectorAll("[data-ashlar-date-dict]");
      for (let v = 0; v < y.length; v++) {
        const S = y[v].getAttribute("data-ashlar-date-dict");
        if (S) {
          const L = Un(y[v], "data-ashlar-date-dict-key");
          L["months-long"] && (L.monthsLong = L["months-long"].split(",").map((I) => I.trim())), L["months-short"] && (L.monthsShort = L["months-short"].split(",").map((I) => I.trim())), Wr(S, L);
        }
      }
    }
    const _ = document.createElement("span");
    _.setAttribute("data-ashlar-date-field", ""), u.parentNode.insertBefore(_, u), _.appendChild(u), this._wrapper = _;
    const A = document.createElement("input");
    A.type = "hidden", A.name = m, u.removeAttribute("name"), u.hasAttribute("data-ashlar-fill-as") && A.setAttribute("data-ashlar-fill-as", u.getAttribute("data-ashlar-fill-as")), u.insertAdjacentElement("afterend", A), this._hidden = A;
    const T = document.createElement("input");
    T.type = "date", T.tabIndex = -1, T.setAttribute("tabindex", "-1"), T.setAttribute("aria-hidden", "true"), T.setAttribute("aria-label", u.getAttribute("data-ashlar-date-label") || "Date picker"), T.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", A.insertAdjacentElement("afterend", T), this._picker = T, u.type = "text";
    const x = document.createElement("button");
    if (x.type = "button", x.setAttribute("aria-label", u.getAttribute("data-ashlar-date-label") || "Open date picker"), x.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', T.insertAdjacentElement("afterend", x), this._btn = x, this._lastISO = "", this._formReset = ge(u, function() {
      const y = p.dom.value;
      if (y) {
        const v = st(y) || ae(y);
        if (v) {
          const S = Gt(v);
          i(p, S, v);
          return;
        }
      }
      l(p);
    }), he(A, o, {
      set: function(y, v) {
        if (v(y), y && y !== "") {
          const S = st(y);
          S && i(p, y, S);
        } else y === "" && l(p);
      }
    }), he(u, o, {
      get: function() {
        return o.get.call(u);
      },
      set: function(y, v) {
        if (p._isFormatting) {
          v(y);
          return;
        }
        if (!y || y === "") {
          v(""), l(p);
          return;
        }
        const S = st(y) || ae(y);
        if (S) {
          const L = Gt(S), I = u.getAttribute(t) || "", M = nt(u), N = Nt(M), k = Se(S, I, M, N);
          v(k), i(p, L, S, k);
        } else
          v(String(y)), l(p);
      }
    }), this._onPickerChange = function() {
      const y = T.value;
      if (y) {
        const v = st(y);
        v && i(p, y, v);
      } else
        l(p);
    }, T.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const y = p.dom.value.trim();
      if (y === "") {
        p._lastISO !== "" && l(p);
        return;
      }
      if (p._lastISO) {
        const S = st(p._lastISO);
        if (S) {
          const L = p.dom.getAttribute(t) || "", I = nt(p.dom), M = Nt(I);
          if (y === Se(S, L, I, M)) return;
        }
      }
      const v = ae(y);
      if (v) {
        const S = Gt(v);
        i(p, S, v);
      } else if (p._lastISO) {
        const S = st(p._lastISO);
        S && p._displayFormatted(S);
      } else
        p.dom.value = "";
    }, u.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      p._openPicker();
    }, x.addEventListener("click", this._onBtnClick), b && b !== "") {
      const y = st(b);
      y && i(p, b, y);
    }
    return this;
  }
  f.prototype._initTextElement = function() {
    const u = this.dom;
    let p = u.getAttribute("data-ashlar-value");
    const b = u.getAttribute("data-ashlar-date"), m = u.getAttribute("datetime");
    let h = null;
    m !== null && m !== "" ? h = m : b !== null && b !== "" && b !== "true" && !In.test(b) && (h = b);
    const _ = this._autoValue && p !== null && p === this._mirrorValue;
    _ && (h !== null || u.textContent !== this._formattedText) && (p = null);
    let A = null;
    u.tagName === "TIME" && m !== null && m !== "" ? A = m : p !== null && p !== "" ? A = p : h !== null ? A = h : A = u.textContent.trim();
    const T = st(A) || ae(A);
    if (T && !isNaN(T.getTime())) {
      const x = Gt(T);
      this._rawValue = x, u.tagName !== "TIME" && (!u.hasAttribute("data-ashlar-value") || _) && (this._autoValue = !0, this._mirrorValue = x, u.getAttribute("data-ashlar-value") !== x && u.setAttribute("data-ashlar-value", x)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, f.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const u = st(this._rawValue);
      if (u) {
        let b = this.dom.getAttribute("data-ashlar-date-format");
        if (!b) {
          const A = this.dom.getAttribute("data-ashlar-date");
          A && In.test(A) && (b = A);
        }
        const m = nt(this.dom), h = Nt(m), _ = Se(u, b || "medium", m, h);
        this._formattedText = _, this.dom.textContent !== _ && (this.dom.textContent = _);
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
    o.set.call(this._hidden, u);
  }, f.prototype._displayFormatted = function(u) {
    const p = this.dom.getAttribute(t) || "", b = nt(this.dom), m = Nt(b);
    this._isFormatting = !0, this.dom.value = Se(u, p, b, m), this._isFormatting = !1;
  }, Object.defineProperty(f.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : o.get.call(this._hidden);
    },
    set: function(u) {
      if (this.isTextElement) {
        if (!u || u === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const b = st(u) || ae(u);
        if (!b) return;
        const m = Gt(b);
        this._rawValue = m, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", m) : this.dom.setAttribute("data-ashlar-value", m), this._formatTextContent();
        return;
      }
      if (!u || u === "") {
        l(this);
        return;
      }
      const p = st(u);
      p && i(this, u, p);
    }
  }), Object.defineProperty(f.prototype, "date", {
    get: function() {
      const u = this.value;
      return u ? st(u) : null;
    },
    set: function(u) {
      if (!u || !(u instanceof Date) || isNaN(u.getTime())) {
        this.value = "";
        return;
      }
      this.value = Gt(u);
    }
  }), Object.defineProperty(f.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), f.prototype.destroy = function() {
    if (this.dom[e] !== this || this._destroyed) return;
    if (this._destroyed = !0, s.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._formReset.dispose(), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const u = this.value, p = this._hidden.name;
    if (this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper) {
      const b = this._wrapper, m = this.dom;
      this._wrapper = null, Kn(function() {
        b.contains(m) && b.parentNode && b.parentNode.insertBefore(m, b), b.remove();
      });
    }
    delete this.dom.value, this.dom.name = p, this.dom.type = "date", u && (this.dom.value = u), delete this.dom[e];
  };
  function g(u) {
    const p = u[e];
    !p || !p.isTextElement || u.textContent !== p._formattedText && (p._autoValue && u.removeAttribute("data-ashlar-value"), p._initTextElement());
  }
  V(t, e, f, "ashlar-date", {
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
    "data-ashlar-nav-exact": { prop: "exact", read: Dt, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = et(n);
  if (history._ashlarNavCallbacks = history._ashlarNavCallbacks || [], !history._ashlarNavPatched) {
    const l = history.pushState;
    history.pushState = function() {
      l.apply(history, arguments);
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
  function o(l) {
    return this.dom = l, tt(this, l, a), this.activeClass = l.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  o.prototype.update = function() {
    if (!this.activeClass || Y(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, c = d(r), f = [];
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
      const p = d(u), b = p === c, m = !this.exact && p !== "/" && c.startsWith(p + "/");
      b || m ? (g.classList.add(this.activeClass), g.setAttribute("aria-current", "page"), f.push(g)) : (g.classList.remove(this.activeClass), g.removeAttribute("aria-current"));
    }
    q(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: f });
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const l = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    l !== -1 && history._ashlarNavCallbacks.splice(l, 1), delete this.dom[e];
  };
  function d(l) {
    try {
      return new URL(l, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return l.replace(/\/$/, "") || "/";
    }
  }
  function i(l, s) {
    const r = l[e];
    if (r) {
      if (s === t) {
        if (!l.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const c = r.activeClass, f = l.getAttribute(t) || "active";
        if (c !== f) {
          const g = l.querySelectorAll("a");
          for (const u of g)
            c && u.classList.remove(c);
          r.activeClass = f;
        }
      }
      r.update();
    }
  }
  V(t, e, o, "ashlar-nav", {
    attributes: n,
    onSubtreeChange: function(l) {
      l[e] && l[e].update();
    }
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._persistBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._persistBound = !0);
  function t() {
    return location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  }
  function e(i, l) {
    const s = i.getAttribute("data-ashlar-persist"), r = s !== null && s !== "" ? s : i.id;
    return r ? i.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + l : "ashlar:" + r + ":" + l : (j('[ashlar-persist] Element requires id or data-ashlar-persist="key"', i), null);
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
  function d(i, l) {
    const s = window.Ashlar && window.Ashlar._attrRegistry, r = s && s.persist || [];
    let c = null;
    for (let p = 0; p < r.length; p++)
      if (r[p].selector === l) {
        c = r[p];
        break;
      }
    if (!c) return;
    const f = c.persist;
    if (o.has(f.attr) || (o.add(f.attr), Wt([f.attr], function(p, b) {
      if (!p.hasAttribute("data-ashlar-persist") || f.hashActive && f.hashActive(p)) return;
      const m = e(p, b);
      if (!m || !a()) return;
      const h = p.getAttribute(b);
      try {
        h === null ? localStorage.removeItem(m) : localStorage.setItem(m, h);
      } catch {
      }
    })), f.hashActive && f.hashActive(i)) return;
    const g = e(i, f.attr);
    if (!g || !a()) return;
    const u = localStorage.getItem(g);
    u !== null && i.setAttribute(f.attr, u);
  }
  ti(d);
})();
function gr(t, e, n, a) {
  const o = (t || "").toLowerCase().trim();
  if (o) return o;
  if ((e || "").toUpperCase() !== "A") return "";
  const d = n || "";
  if (!d.startsWith("#")) return "";
  const i = d.slice(1);
  if (!i) return "";
  const l = i.split("&"), s = (a || "").toLowerCase().trim();
  if (s)
    for (const f of l) {
      const g = f.indexOf(":");
      if (g > 0 && f.slice(0, g).toLowerCase().trim() === s)
        return f.slice(g + 1).toLowerCase().trim();
    }
  const r = l[l.length - 1] || "", c = r.indexOf(":");
  return (c > 0 ? r.slice(c + 1) : r).toLowerCase().trim();
}
function _r(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (d) => (d.tagName || "").toUpperCase() === "A" && (d.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, o = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !o ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!o,
    warning: null
  };
}
function yr(t, e, n) {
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
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: Dt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, d = et(o);
  function i(s) {
    return this.dom = s, tt(this, s, d), this.activeKey = null, l.call(this), this;
  }
  function l() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const s = this.tabs.map((f) => ({
      tagName: f.tagName,
      href: f.getAttribute("href")
    })), r = _r(s, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? j('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && j("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const f of this.tabs) {
      const g = gr(f.getAttribute("data-ashlar-tab"), f.tagName, f.getAttribute("href"), this.nsKey);
      g ? this.mapTabs[g] = f : j('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', f);
    }
    for (const f of this.panels) {
      const g = (f.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      g && (this.mapPanels[g] = f);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const c = this;
    this._clickHandlers = [];
    for (const f of this.tabs) {
      if (f[e + "Trigger"]) continue;
      const g = function(u) {
        const p = f.tagName === "A";
        if (!p && (u.ctrlKey || u.metaKey || u.button === 1)) return;
        const b = gr(f.getAttribute("data-ashlar-tab"), f.tagName, f.getAttribute("href"), c.nsKey);
        b && (p && !jn(u) || (c.hashEnabled ? ct(c.nsKey) === b ? c.dom.setAttribute("data-ashlar-tabs-active", b) : gt(c.nsKey, b) : c.dom.setAttribute("data-ashlar-tabs-active", b)));
      };
      f.addEventListener("click", g), f[e + "Trigger"] = g, c._clickHandlers.push({ el: f, handler: g });
    }
    if (this._onRequestSelect = function(f) {
      const g = f.detail && (f.detail.key || f.detail.tab);
      g && c.select(g);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!c.hashEnabled) return;
      const f = ct(c.nsKey);
      c.dom.setAttribute("data-ashlar-tabs-active", f !== null ? f : c.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const f = yr(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", f);
    }
  }
  i.prototype.select = function(s) {
    const r = (s + "").toLowerCase().trim();
    r && (this.hashEnabled ? ct(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : gt(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(s) {
    var c;
    if (s = yr(s, Object.keys(this.mapPanels), this.defaultKey), s === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && Y(this.dom, "ashlar-tabs:before-change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && ct(this.nsKey) !== r && gt(this.nsKey, r));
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
      const p = u ? "false" : "true";
      g.getAttribute("aria-hidden") !== p && g.setAttribute("aria-hidden", p);
    }
    if (this.autoFocus) {
      const f = (c = this.mapPanels[s]) == null ? void 0 : c.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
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
  }, V(t, e, i, "ashlar-tabs", {
    attributes: o,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(s) {
        const r = Array.from(s.querySelectorAll("[data-ashlar-tab]")).map(function(f) {
          return { tagName: f.tagName, href: f.getAttribute("href") };
        }), c = (s.getAttribute("data-ashlar-tabs-key") || s.id || "").toLowerCase().trim();
        return _r(r, c).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", a = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-toggle": { effect: g, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, d = /* @__PURE__ */ new Set();
  let i = null;
  function l(u, p) {
    return p === "open" ? "open" : p === "close" || u === "open" ? "close" : "open";
  }
  function s() {
    i || (i = function(u) {
      if (Ut(u)) return;
      const p = u.target.closest("[" + n + "]");
      if (!p || Mn(p)) return;
      const b = p.getAttribute(n);
      if (!b) return;
      const m = document.getElementById(b);
      if (!m || !m[e]) return;
      u.preventDefault();
      const h = p.getAttribute(a) || "toggle", _ = m.getAttribute(t);
      m.setAttribute(t, l(_, h));
    }, document.addEventListener("click", i));
  }
  function r() {
    d.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function c(u, p) {
    if (!u || !u.id) return;
    const b = document.querySelectorAll(
      "[" + n + '="' + u.id + '"]'
    );
    for (let m = 0; m < b.length; m++)
      b[m].setAttribute("aria-expanded", p ? "true" : "false");
  }
  function f(u) {
    this.dom = u;
    const p = this;
    return this._onRequestOpen = function() {
      p.open();
    }, this._onRequestClose = function() {
      p.close();
    }, this._onRequestToggle = function() {
      p.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = u.getAttribute(t) === "open", this.isOpen && u.classList.add("open"), c(u, this.isOpen), d.add(this), s(), this;
  }
  f.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, f.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, f.prototype.toggle = function() {
    const u = this.dom.getAttribute(t);
    this.dom.setAttribute(t, l(u, "toggle"));
  }, f.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), d.delete(this), delete this.dom[e], r());
  };
  function g(u) {
    const p = u[e];
    if (!p) return;
    const m = u.getAttribute(t) === "open";
    if (m !== p.isOpen)
      if (m) {
        if (Y(u, "ashlar-toggle:before-open", { target: u }).defaultPrevented) {
          u.setAttribute(t, "close");
          return;
        }
        p.isOpen = !0, u.classList.add("open"), c(u, !0), q(u, "ashlar-toggle:open", { target: u });
      } else {
        if (Y(u, "ashlar-toggle:before-close", { target: u }).defaultPrevented) {
          u.setAttribute(t, "open");
          return;
        }
        p.isOpen = !1, u.classList.remove("open"), c(u, !1), q(u, "ashlar-toggle:close", { target: u });
      }
  }
  V(t, e, f, "ashlar-toggle", {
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
    return this.dom = o, this._onToggleOpen = function(d) {
      if (!d.detail || !d.detail.target || d.detail.target.closest("[data-ashlar-accordion]") !== o) return;
      const i = o.querySelectorAll("[data-ashlar-toggle]");
      for (const l of i)
        l !== d.detail.target && l.closest("[data-ashlar-accordion]") === o && l.getAttribute("data-ashlar-toggle") === "open" && l.setAttribute("data-ashlar-toggle", "close");
      q(o, "ashlar-accordion:change", { target: d.detail.target });
    }, o.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, V(t, e, a, "ashlar-accordion", {
    attributes: n
  });
})();
const Te = typeof Symbol == "function" ? Symbol.for("ashlar.floatingStack") : "__ashlarFloatingStack__", le = "data-ashlar-floating-stacked", br = { stack: [], escHandler: null };
function Je() {
  if (typeof window > "u") return br;
  try {
    return (!Object.prototype.hasOwnProperty.call(window, Te) || !window[Te]) && (window[Te] = { stack: [], escHandler: null }), window[Te];
  } catch {
    return br;
  }
}
function wr() {
  if (typeof document > "u") return [];
  try {
    return Array.from(document.querySelectorAll("dialog:modal"));
  } catch {
    return [];
  }
}
function Rn(t, e) {
  return !e || !t ? !1 : typeof t.composedPath == "function" ? t.composedPath().indexOf(e) !== -1 : typeof e.contains == "function" && e.contains(t.target);
}
function Qn(t, e) {
  if (!t || !e || !Rn(e, t)) return !1;
  if (e.target !== t || !e.isTrusted || !(e.detail > 0)) return !0;
  const n = t.getBoundingClientRect();
  return e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
}
function Ra(t) {
  if (!t) return [];
  const e = Je(), n = /* @__PURE__ */ new Set([t]), a = [t];
  for (; a.length > 0; ) {
    const o = a.shift();
    for (let d = 0; d < e.stack.length; d++) {
      const i = e.stack[d];
      if (n.has(i)) continue;
      const l = typeof i.getTrigger == "function" ? i.getTrigger() : null;
      !!(o.panel && i.panel && o.panel.contains && o.panel.contains(i.panel) || o.host && i.host && o.host.contains && o.host.contains(i.host) || l && (o.panel && o.panel.contains && o.panel.contains(l) || o.host && o.host.contains && o.host.contains(l))) && (n.add(i), a.push(i));
    }
  }
  return n.delete(t), n.size === 0 ? [] : e.stack.filter(function(o) {
    return n.has(o);
  });
}
function qa(t, e) {
  const n = Ra(t);
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (Qn(o.panel, e)) return !0;
    const d = typeof o.getTrigger == "function" ? o.getTrigger() : null;
    if (d && Rn(e, d) || o.host && o.host !== o.panel && e.target !== o.panel && Rn(e, o.host)) return !0;
  }
  return !1;
}
function Da(t) {
  const e = Ra(t);
  for (let n = e.length - 1; n >= 0; n--)
    typeof e[n].onAncestorClose == "function" && e[n].onAncestorClose();
}
function Oa() {
  const t = Je();
  let e = 0;
  for (let n = 0; n < t.stack.length; n++) {
    const a = t.stack[n] && t.stack[n].panel;
    !a || !a.isConnected || (e === 0 ? a.hasAttribute(le) && a.removeAttribute(le) : a.hasAttribute(le) || a.setAttribute(le, ""), e++);
  }
}
function Ma(t) {
  if (!t) return;
  const e = Je();
  t.modalsAtOpen = new Set(wr());
  const n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), e.stack.push(t), Oa(), !e.escHandler && typeof document < "u" && (e.escHandler = function(a) {
    if (a.key !== "Escape" || a.defaultPrevented || a.isComposing || e.stack.length === 0) return;
    const o = e.stack[e.stack.length - 1];
    wr().some(function(l) {
      return !(o.modalsAtOpen && o.modalsAtOpen.has(l));
    }) || (a.preventDefault(), typeof o.onEscape == "function" && o.onEscape());
  }, document.addEventListener("keydown", e.escHandler));
}
function We(t) {
  const e = Je(), n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), t && t.panel && typeof t.panel.removeAttribute == "function" && t.panel.removeAttribute(le), Oa(), e.stack.length === 0 && e.escHandler && typeof document < "u" && (document.removeEventListener("keydown", e.escHandler), e.escHandler = null);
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
  }, o = et(a);
  function d(i) {
    this.dom = i, tt(this, i, o), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const l = this;
    return this._overlayEntry = this.toggleEl ? {
      panel: this.toggleEl,
      host: i,
      getTrigger: function() {
        return l.triggerBtn;
      },
      onEscape: function() {
        l.toggleEl && l.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (l._dismissReason = "escape", l.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          l.toggleEl && l.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (l._dismissReason = null);
        }));
      },
      onAncestorClose: function() {
        l.toggleEl && l.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (l._dismissReason = "ancestor", l.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          l.toggleEl && l.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (l._dismissReason = null);
        }));
      }
    } : null, this._onRequestOpen = function() {
      l.toggleEl && l.toggleEl.setAttribute("data-ashlar-toggle", "open");
    }, this._onRequestClose = function() {
      l.toggleEl && l.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onRequestToggle = function() {
      if (l.toggleEl) {
        const s = l.toggleEl.getAttribute("data-ashlar-toggle");
        l.toggleEl.setAttribute("data-ashlar-toggle", s === "open" ? "close" : "open");
      }
    }, this._onKeydown = function(s) {
      const r = l.toggleEl && l.toggleEl.getAttribute("data-ashlar-toggle") === "open";
      if (s.key === "Tab") {
        r && (l.triggerBtn && l.triggerBtn.focus(), l.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const c = l._getMenuItems().filter(bt);
      if (c.length === 0) return;
      if (!r && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        s.preventDefault(), l.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const g = l._getMenuItems().filter(bt);
          g.length > 0 && l._focusItem(g, s.key === "ArrowDown" ? 0 : g.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const f = c.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const g = f < c.length - 1 ? f + 1 : 0;
        l._focusItem(c, g);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const g = f > 0 ? f - 1 : c.length - 1;
        l._focusItem(c, g);
      } else s.key === "Home" ? (s.preventDefault(), l._focusItem(c, 0)) : s.key === "End" && (s.preventDefault(), l._focusItem(c, c.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onNativeToggle = function(s) {
      s.target === l.toggleEl && s.newState === "closed" && l.toggleEl.getAttribute("data-ashlar-toggle") === "open" && l.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== l.toggleEl || (l._dismissReason = null, l.triggerBtn && l.triggerBtn.setAttribute("aria-expanded", "true"), typeof l.toggleEl.showPopover == "function" && l.toggleEl.isConnected && !l.toggleEl.matches(":popover-open") && l.toggleEl.showPopover(), l._initMenuAria(), l._reposition(), l._addOutsideClickListener(), l._addScrollRepositionListener(), l._addResizeCloseListener(), Ma(l._overlayEntry), q(i, "ashlar-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      if (!s.detail || s.detail.target !== l.toggleEl) return;
      const r = l._dismissReason;
      l._dismissReason = null;
      const c = typeof document < "u" ? document.activeElement : null;
      Da(l._overlayEntry);
      const f = !!(c && (l.toggleEl && l.toggleEl.contains(c) || c === document.body));
      l.triggerBtn && l.triggerBtn.setAttribute("aria-expanded", "false"), l._removeOutsideClickListener(), l._removeScrollRepositionListener(), l._removeResizeCloseListener(), l.toggleEl.style.top = "", l.toggleEl.style.left = "", l.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof l.toggleEl.hidePopover == "function" && l.toggleEl.matches(":popover-open") && l.toggleEl.hidePopover(), We(l._overlayEntry), !l._destroying && r !== "outside" && r !== "ancestor" && r !== "resize" && (r === "escape" || f) && l.triggerBtn && l.triggerBtn.isConnected && bt(l.triggerBtn) && l.triggerBtn.focus(), q(i, "ashlar-dropdown:close", { target: s.detail.target });
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.addEventListener("toggle", this._onNativeToggle)), this;
  }
  d.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const s of i)
      s.closest("[data-ashlar-dropdown-menu]") === this.toggleEl && !s.closest("[data-ashlar-popover]") && s.setAttribute("role", "none");
    const l = this._getMenuItems();
    for (let s = 0; s < l.length; s++)
      l[s].setAttribute("role", "menuitem"), l[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, d.prototype._getMenuItems = function() {
    if (!this.toggleEl) return [];
    const i = this.toggleEl;
    return Array.from(i.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')).filter(function(l) {
      return l.closest("[data-ashlar-dropdown-menu]") === i && !l.closest("[data-ashlar-popover]");
    });
  }, d.prototype._focusItem = function(i, l) {
    for (let s = 0; s < i.length; s++)
      i[s].setAttribute("tabindex", s === l ? "0" : "-1");
    i[l] && i[l].focus();
  }, d.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), l = Tn(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, c = He(i, l, r, s), f = c.top + "px", g = c.left + "px";
    this.toggleEl.style.top !== f && (this.toggleEl.style.top = f), this.toggleEl.style.left !== g && (this.toggleEl.style.left = g), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== c.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", c.placement);
  }, d.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(l) {
      i.dom.contains(l.target) && l.target !== i.toggleEl && !(i.toggleEl && i.toggleEl.contains(l.target)) || Qn(i.toggleEl, l) || qa(i._overlayEntry, l) || i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "outside", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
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
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this._overlayEntry && We(this._overlayEntry), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.removeEventListener("toggle", this._onNativeToggle)), delete this.dom[e]);
  }, V(t, e, d, "ashlar-dropdown", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", a = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: l, description: "Control state of the popover" },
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
    }, this._onRequestOpen = function(c) {
      const f = c.detail && c.detail.trigger ? c.detail.trigger : null;
      r.open(f);
    }, this._onRequestClose = function() {
      r.close();
    }, this._onRequestToggle = function(c) {
      const f = c.detail && c.detail.trigger ? c.detail.trigger : null;
      r.toggle(f);
    }, this._onNativeToggle = function(c) {
      c.target === r.dom && c.newState === "closed" && r.isOpen && (r._applyClose(), r.dom.setAttribute(t, "closed"));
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
    const r = Tn(this.dom);
    if (this.trigger) {
      const u = this.trigger.getBoundingClientRect(), p = this.dom.getAttribute(a) || "bottom", b = He(u, r, p, 8);
      this.dom.style.top = b.top + "px", this.dom.style.left = b.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", b.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const c = this, f = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), g = Array.prototype.find.call(f, function(u) {
      return u.closest("[data-ashlar-popover]") === c.dom && bt(u);
    });
    g ? g.focus() : this.dom.focus(), this._boundDocClick = function(u) {
      Qn(c.dom, u) || c.trigger && c.trigger.contains(u.target) || qa(c._overlayEntry, u) || (c._dismissReason = "outside", c.close());
    }, c._docClickTimeout = setTimeout(function() {
      c._docClickTimeout = null, document.addEventListener("click", c._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!c.trigger || !document.contains(c.dom)) return;
      const u = c.trigger.getBoundingClientRect(), p = Tn(c.dom), b = c.dom.getAttribute(a) || "bottom", m = He(u, p, b, 8), h = m.top + "px", _ = m.left + "px";
      c.dom.style.top !== h && (c.dom.style.top = h), c.dom.style.left !== _ && (c.dom.style.left = _), c.dom.getAttribute("data-ashlar-popover-placement") !== m.placement && c.dom.setAttribute("data-ashlar-popover-placement", m.placement);
    }, this._boundReposition = function() {
      c._repositionRaf || (c._repositionRaf = requestAnimationFrame(function() {
        c._repositionRaf = null, c._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), Ma(this._overlayEntry), q(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, d.prototype._applyClose = function() {
    const s = this._dismissReason;
    this._dismissReason = null;
    const r = typeof document < "u" ? document.activeElement : null;
    this.isOpen = !1, Da(this._overlayEntry), this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false");
    const c = !!(r && (this.dom.contains(r) || r === document.body));
    typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover(), We(this._overlayEntry), !this._destroying && s !== "outside" && s !== "ancestor" && (s === "escape" || c) && (this.trigger && this.trigger.isConnected && bt(this.trigger) ? this.trigger.focus() : this._previousFocus && this._previousFocus.isConnected && bt(this._previousFocus) && this._previousFocus.focus()), this._previousFocus = null, q(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, d.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen ? this._applyClose() : We(this._overlayEntry), delete this.dom[e]);
  };
  function i(s) {
    this.dom = s;
    const r = s.getAttribute(n);
    return s.setAttribute("aria-haspopup", "dialog"), s.setAttribute("aria-expanded", "false"), s.setAttribute("aria-controls", r), this._onClick = function(c) {
      if (c.ctrlKey || c.metaKey || c.button === 1) return;
      c.preventDefault();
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
  function l(s) {
    const r = s[e];
    if (!r) return;
    const f = s.getAttribute(t) === "open";
    if (f !== r.isOpen)
      if (f) {
        if (Y(s, "ashlar-popover:before-open", {
          popoverId: s.id,
          target: s,
          trigger: r.trigger
        }).defaultPrevented) {
          s.setAttribute(t, "closed");
          return;
        }
        r._applyOpen(r.trigger);
      } else {
        if (Y(s, "ashlar-popover:before-close", {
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
  V(t, e, d, "ashlar-popover", {
    attributes: o
  }), V(n, e + "Trigger", i, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", o = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const d = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, l = null, s = null, r = null, c = null, f = null, g = null;
  function u() {
    return l && l.parentNode || (l = document.getElementById(o), l || (l = document.createElement("div"), l.id = o, document.body.appendChild(l)), l.hasAttribute("popover") || l.setAttribute("popover", "manual")), l;
  }
  function p() {
    g || (g = function(A) {
      A.key === "Escape" && h();
    }, document.addEventListener("keydown", g));
  }
  function b() {
    g && (document.removeEventListener("keydown", g), g = null);
  }
  function m(A) {
    if (r === A) return;
    h();
    const T = A.getAttribute(e) || A.getAttribute("title");
    if (!T) return;
    u(), typeof l.showPopover == "function" && l.showPopover(), A.hasAttribute("title") && (c = A.getAttribute("title"), A.removeAttribute("title"));
    const x = A.getAttribute("aria-describedby");
    x ? f = x : f = null;
    const y = document.createElement("div");
    y.className = "ashlar-tooltip", y.textContent = T, A[a + "Uid"] || (i += 1, A[a + "Uid"] = "ashlar-tooltip-" + i), y.id = A[a + "Uid"], l.appendChild(y);
    const v = y.offsetWidth, S = y.offsetHeight, L = A.getBoundingClientRect(), I = A.getAttribute(n) || "top", M = He(L, { width: v, height: S }, I, 6);
    y.style.top = M.top + "px", y.style.left = M.left + "px", y.setAttribute("data-ashlar-tooltip-placement", M.placement), f ? A.setAttribute("aria-describedby", f + " " + y.id) : A.setAttribute("aria-describedby", y.id), s = y, r = A, p();
  }
  function h() {
    if (!s) {
      b();
      return;
    }
    r && (f !== null ? r.setAttribute("aria-describedby", f) : r.removeAttribute("aria-describedby"), f = null, c !== null && r.setAttribute("title", c)), c = null, s.parentNode && s.parentNode.removeChild(s), s = null, r = null, l && typeof l.hidePopover == "function" && l.matches(":popover-open") && l.hidePopover(), b();
  }
  function _(A) {
    return this.dom = A, A.hasAttribute("data-ashlar-tooltip-enhanced") || (A.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      m(A);
    }, this._onLeave = function() {
      r === A && !A.contains(document.activeElement) && h();
    }, this._onFocus = function() {
      m(A);
    }, this._onBlur = function() {
      r === A && !A.matches(":hover") && h();
    }, A.addEventListener("mouseenter", this._onEnter), A.addEventListener("mouseleave", this._onLeave), A.addEventListener("focus", this._onFocus, !0), A.addEventListener("blur", this._onBlur, !0), this;
  }
  _.prototype.destroy = function() {
    const A = this.dom;
    A.removeEventListener("mouseenter", this._onEnter), A.removeEventListener("mouseleave", this._onLeave), A.removeEventListener("focus", this._onFocus, !0), A.removeEventListener("blur", this._onBlur, !0), r === A && h(), this._addedEnhancedAttr && A.removeAttribute("data-ashlar-tooltip-enhanced"), delete A[a], delete A[a + "Uid"];
  }, V(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    a,
    _,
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
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Zt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Zt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, o = et(a);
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
  function l(m) {
    this.dom = m, tt(this, m, o);
    const h = Array.from(m.querySelectorAll("[data-ashlar-toast-item]"));
    for (; h.length > this.max; ) m.removeChild(h.shift());
    for (const _ of h) u(_, this);
    return h.length > 0 && d(m), this;
  }
  l.prototype.enqueue = function(m) {
    if (!m) return;
    const h = s(m, this.dom);
    if (!h) return;
    const _ = Number.isFinite(m.timeout) ? m.timeout : this.timeoutDefault;
    c(this, h), _ > 0 && (h._timer = setTimeout(() => f(h), _));
  }, l.prototype.clear = function() {
    for (const m of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      f(m);
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        f(m);
      i(this.dom), delete this.dom[e];
    }
  };
  function s(m, h) {
    const _ = ((m.type || "") + "").trim().toLowerCase(), A = lt(h, n, "ashlar-toast");
    if (!A)
      return j('[ashlar-toast] Template "' + n + '" not found'), null;
    dt(A, {
      type: _,
      title: m.title,
      message: typeof m.message == "string" ? m.message : void 0
    });
    const T = A.firstElementChild;
    if (!T) return null;
    T.hasAttribute("data-ashlar-toast-item") || T.setAttribute("data-ashlar-toast-item", ""), T.classList.add("ashlar-enter");
    const x = T.querySelector('[data-ashlar-field="message"]');
    x && r(x, m);
    const y = T.querySelector("[data-ashlar-toast-close]");
    return y && y.addEventListener("click", function() {
      f(T);
    }), T;
  }
  function r(m, h) {
    if (Array.isArray(h.message)) {
      const _ = document.createElement("ul");
      for (const A of h.message) {
        const T = document.createElement("li");
        T.textContent = A, _.appendChild(T);
      }
      m.appendChild(_);
    }
    if (h.data && h.data.errors) {
      const _ = document.createElement("ul");
      for (const A of Object.values(h.data.errors).flat()) {
        const T = document.createElement("li");
        T.textContent = A, _.appendChild(T);
      }
      m.appendChild(_);
    }
  }
  function c(m, h) {
    const _ = Array.from(m.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; _.length >= m.max && _.length > 0; ) m.dom.removeChild(_.shift());
    m.dom.appendChild(h), d(m.dom), requestAnimationFrame(() => h.classList.remove("ashlar-enter"));
  }
  function f(m) {
    if (!m || !m.parentNode) return;
    const h = m.parentNode;
    clearTimeout(m._timer), m.classList.remove("ashlar-enter"), m.classList.add("ashlar-out"), setTimeout(() => {
      m.parentNode && (m.parentNode.removeChild(m), i(h));
    }, 200);
  }
  function g(m) {
    let h = m && m.container;
    return typeof h == "string" && (h = document.querySelector(h)), h instanceof HTMLElement || (h = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), h || null;
  }
  function u(m, h) {
    if (m._ashlarToastHydrated) return;
    m._ashlarToastHydrated = !0;
    const _ = m.querySelector("[data-ashlar-toast-close]");
    _ && _.addEventListener("click", function() {
      f(m);
    });
    const A = +(m.getAttribute("data-ashlar-toast-timeout") ?? h.timeoutDefault);
    A > 0 && (m._timer = setTimeout(function() {
      f(m);
    }, A));
  }
  function p(m) {
    const h = m.detail || {}, _ = g(h);
    if (!_) {
      j("[ashlar-toast] No toast container found");
      return;
    }
    (_[e] || (_[e] = new l(_))).enqueue(h);
  }
  function b(m) {
    const h = m && m.detail || {};
    if (h.container) {
      const _ = g(h);
      _ && (_[e] || (_[e] = new l(_))).clear();
    } else {
      const _ = document.querySelectorAll("[" + t + "]");
      for (const A of Array.from(_))
        (A[e] || (A[e] = new l(A))).clear();
    }
  }
  vt(function() {
    window.addEventListener("ashlar-toast:enqueue", p), window.addEventListener("ashlar-toast:clear", b), window.addEventListener("ashlar-modal:open", function() {
      const m = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const h of Array.from(m))
        h.querySelectorAll("[data-ashlar-toast-item]").length > 0 && d(h);
    });
  }, "ashlar-toast"), V(t, e, l, "ashlar-toast", {
    attributes: a
  });
})();
function $i(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function Na(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function Qi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = Na(t.name), a = String(t.type || "").toLowerCase();
  return e.some((o) => {
    if (o.includes("/")) {
      if (o.endsWith("/*")) {
        const d = o.slice(0, -1);
        return a.startsWith(d);
      }
      return a === o;
    }
    return n === o;
  });
}
function Xi(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, o = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], d = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(d, o.length - 1), l = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(l) + " " + o[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-upload": { prop: "uploadUrl", read: Z, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: Z, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Zt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Zt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
    "data-ashlar-upload-file-field": { prop: "fileFieldName", read: Z, type: "string", fallback: n, description: "Form data field name used for file payloads" },
    "data-ashlar-upload-ids-field": { prop: "idsFieldName", read: Z, type: "string", fallback: a, description: "Form field name for submitting uploaded file IDs" },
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
  }, d = et(o);
  function i(r, c, f) {
    return Xi(r, c, f);
  }
  function l() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function s(r) {
    this.dom = r, tt(this, r, d), this.dict = Un(r, "data-ashlar-upload-dict"), this.locale = nt(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || j('[ashlar-upload] Missing <input type="file"> in container:', r);
    const c = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = $i(c), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const c = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let g = 0; g < c.length; g++) {
      const u = c[g], p = u.getAttribute("data-ashlar-upload-id"), b = "file-" + ++r.fileIdCounter;
      u.setAttribute("data-ashlar-upload-local-id", b);
      const m = u.querySelector('[data-ashlar-field="name"]'), h = u.querySelector('[data-ashlar-field="sizeText"]'), _ = u.getAttribute("data-ashlar-upload-size"), A = _ ? parseInt(_, 10) : null;
      r.uploadedFiles.set(b, {
        serverId: p || null,
        name: m ? m.textContent.trim() : "",
        size: A !== null && !isNaN(A) ? A : h ? h.textContent.trim() : ""
      });
    }
    const f = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < f.length; g++) {
      const u = f[g];
      if (u.name === r.idsFieldName && u.value && !Array.from(r.uploadedFiles.values()).some(function(b) {
        return String(b.serverId) === String(u.value);
      })) {
        const b = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(b, {
          serverId: u.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const r = this, c = this.dom.querySelectorAll('input[type="hidden"]');
    for (let f = 0; f < c.length; f++)
      c[f].name === r.idsFieldName && c[f].remove();
    for (const [, f] of this.uploadedFiles)
      if (f.serverId) {
        const g = document.createElement("input");
        g.type = "hidden", g.name = r.idsFieldName, g.value = f.serverId, r.dom.appendChild(g);
      }
  }, s.prototype._bindEvents = function() {
    const r = this;
    this._onZoneClick = function(c) {
      r.zone === r.dom && c.target.closest("[data-ashlar-upload-list], [data-ashlar-upload-action], input, button, a") || r.input && c.target !== r.input && r.input.click();
    }, this._onInputChange = function() {
      r.input && r.input.files && (r.upload(r.input.files), r.input.value = "");
    }, this._onDragEnter = function(c) {
      c.preventDefault(), c.stopPropagation(), r._dragDepth++, r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragOver = function(c) {
      c.preventDefault(), c.stopPropagation(), r.zone.setAttribute("data-ashlar-upload-state", "dragover");
    }, this._onDragLeave = function(c) {
      c.preventDefault(), c.stopPropagation(), r._dragDepth--, r._dragDepth <= 0 && (r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"));
    }, this._onDrop = function(c) {
      c.preventDefault(), c.stopPropagation(), r._dragDepth = 0, r.zone.removeAttribute("data-ashlar-upload-state"), c.dataTransfer && c.dataTransfer.files && r.upload(c.dataTransfer.files);
    }, this._onListClick = function(c) {
      const f = c.target.closest('[data-ashlar-upload-action="remove"]');
      if (!f || !r.list || !r.list.contains(f) || f.disabled) return;
      const g = f.closest("[data-ashlar-upload-item]");
      if (g) {
        const u = g.getAttribute("data-ashlar-upload-local-id");
        u && r.remove(u);
      }
    }, this._onRequestUpload = function(c) {
      c.detail && c.detail.files && r.upload(c.detail.files);
    }, this._onRequestRemove = function(c) {
      if (c.detail) {
        const f = c.detail.localId !== void 0 ? c.detail.localId : c.detail.serverId;
        f !== void 0 && r.remove(f);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(r) {
    const c = this, f = Array.from(r);
    for (let g = 0; g < f.length; g++) {
      const u = f[g];
      if (c.maxFiles > 0 && c.uploadedFiles.size >= c.maxFiles) {
        q(c.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "max-files"
        });
        continue;
      }
      if (!Qi(u, c.allowedExts)) {
        q(c.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "accept"
        });
        continue;
      }
      if (c.maxSize > 0 && u.size > c.maxSize) {
        q(c.dom, "ashlar-upload:invalid", {
          file: u,
          reason: "max-size"
        });
        continue;
      }
      Y(c.dom, "ashlar-upload:before-upload", { file: u }).defaultPrevented || c._uploadSingleFile(u);
    }
  }, s.prototype._uploadSingleFile = function(r) {
    const c = this, f = "file-" + ++c.fileIdCounter, g = Na(r.name);
    let u = null;
    if (this.list) {
      const _ = lt(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (_ && (u = _.firstElementChild, u)) {
        u.setAttribute("data-ashlar-upload-item", ""), u.setAttribute("data-ashlar-upload-local-id", f), u.setAttribute("data-ashlar-upload-ext", g), u.setAttribute("data-ashlar-upload-state", "uploading"), dt(u, {
          name: r.name,
          sizeText: "0%",
          removeLabel: c.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const A = u.querySelector('[data-ashlar-upload-action="remove"]');
        A && (A.disabled = !0);
        const T = u.querySelector("[data-ashlar-progress]");
        T && T.setAttribute("data-ashlar-progress", "0"), c.list.appendChild(u);
      }
    }
    const p = new FormData();
    p.append(c.fileFieldName, r);
    const b = this.dom.querySelectorAll("input, select, textarea");
    for (let _ = 0; _ < b.length; _++) {
      const A = b[_];
      !A.name || A.name === c.idsFieldName || A.type === "file" || (A.type === "checkbox" || A.type === "radio") && !A.checked || p.append(A.name, A.value);
    }
    const m = new XMLHttpRequest();
    c.uploadedFiles.set(f, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: m
    }), m.upload.addEventListener("progress", function(_) {
      if (_.lengthComputable) {
        const A = Math.round(_.loaded / _.total * 100);
        if (u) {
          const T = u.querySelector("[data-ashlar-progress]");
          T && T.setAttribute("data-ashlar-progress", String(A)), dt(u, { sizeText: A + "%" });
        }
        q(c.dom, "ashlar-upload:progress", {
          localId: f,
          file: r,
          percent: A,
          loaded: _.loaded,
          total: _.total
        });
      }
    }), m.addEventListener("load", function() {
      const _ = c.uploadedFiles.get(f);
      if (_ && delete _.xhr, m.status >= 200 && m.status < 300) {
        let A;
        try {
          A = JSON.parse(m.responseText);
        } catch (x) {
          h(c.dict.error || "Error", m.status, x);
          return;
        }
        const T = A.id || A.serverId;
        if (u) {
          u.removeAttribute("data-ashlar-upload-state"), T && u.setAttribute("data-ashlar-upload-id", String(T)), dt(u, {
            sizeText: i(A.size || r.size, c.locale, c.dict),
            uploading: !1
          });
          const x = u.querySelector('[data-ashlar-upload-action="remove"]');
          x && (x.disabled = !1);
        }
        _ && (_.serverId = T, _.size = A.size || r.size, _.name = A.name || r.name), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:uploaded", {
          localId: f,
          serverId: T,
          name: A.name || r.name,
          size: A.size || r.size,
          response: A
        });
      } else {
        let A = "";
        try {
          A = JSON.parse(m.responseText).message || "";
        } catch {
        }
        h(A, m.status, null);
      }
    }), m.addEventListener("error", function() {
      const _ = c.uploadedFiles.get(f);
      _ && delete _.xhr, h("", 0, null);
    });
    function h(_, A, T) {
      if (u) {
        u.setAttribute("data-ashlar-upload-state", "error"), dt(u, {
          sizeText: c.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const x = u.querySelector('[data-ashlar-upload-action="remove"]');
        x && (x.disabled = !1);
      }
      q(c.dom, "ashlar-upload:error", {
        file: r,
        message: _,
        status: A,
        error: T
      });
    }
    c.uploadUrl ? (m.open("POST", c.uploadUrl), m.setRequestHeader("X-CSRF-TOKEN", l()), m.setRequestHeader("X-Requested-With", "XMLHttpRequest"), m.setRequestHeader("Accept", "application/json"), m.send(p)) : j("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, s.prototype.remove = function(r) {
    const c = this;
    let f = null, g = null;
    if (c.uploadedFiles.has(r))
      f = r, g = c.uploadedFiles.get(r);
    else
      for (const [m, h] of c.uploadedFiles)
        if (String(h.serverId) === String(r)) {
          f = m, g = h;
          break;
        }
    if (!f || !g || Y(c.dom, "ashlar-upload:before-remove", {
      localId: f,
      serverId: g.serverId
    }).defaultPrevented) return;
    const p = c.list ? c.list.querySelector('[data-ashlar-upload-local-id="' + f + '"]') : null;
    if (g.xhr && typeof g.xhr.abort == "function" && g.xhr.abort(), !g.serverId) {
      p && p.remove(), c.uploadedFiles.delete(f), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:removed", { localId: f, serverId: null });
      return;
    }
    let b = null;
    if (c.deleteUrlPattern ? b = c.deleteUrlPattern.replace("{id}", encodeURIComponent(g.serverId)) : c.uploadUrl && c.uploadUrl.includes("{id}") && (b = c.uploadUrl.replace("{id}", encodeURIComponent(g.serverId))), !b) {
      p && p.remove(), c.uploadedFiles.delete(f), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:removed", { localId: f, serverId: g.serverId });
      return;
    }
    p && (p.setAttribute("data-ashlar-upload-state", "deleting"), dt(p, { deleting: !0 })), fetch(b, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": l(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(m) {
      m.ok ? (p && p.remove(), c.uploadedFiles.delete(f), c._syncHiddenInputs(), q(c.dom, "ashlar-upload:removed", {
        localId: f,
        serverId: g.serverId
      })) : (p && (p.removeAttribute("data-ashlar-upload-state"), dt(p, { deleting: !1 })), q(c.dom, "ashlar-upload:error", {
        file: g,
        message: "",
        status: m.status
      }));
    }).catch(function(m) {
      p && (p.removeAttribute("data-ashlar-upload-state"), dt(p, { deleting: !1 })), q(c.dom, "ashlar-upload:error", {
        file: g,
        message: "",
        status: 0,
        error: m
      });
    });
  }, s.prototype.clear = function() {
    const r = this;
    if (!Y(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, f] of this.uploadedFiles)
        if (f.xhr && typeof f.xhr.abort == "function" && f.xhr.abort(), f.serverId) {
          let g = null;
          r.deleteUrlPattern ? g = r.deleteUrlPattern.replace("{id}", encodeURIComponent(f.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (g = r.uploadUrl.replace("{id}", encodeURIComponent(f.serverId))), g && fetch(g, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": l(),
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
  }, V(t, e, s, "ashlar-upload", {
    attributes: o
  });
})();
function Fa(t, e) {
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
function Pa(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const o = n.length;
    for (let d = 0; d < o; d++)
      a += String.fromCharCode(n[d]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Ba(t) {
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
function Ua(t, e) {
  const n = String(e || "ashlar-ashlar");
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const o = a.length || 1, d = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    d[i] = t[i] ^ a[i % o];
  return d;
}
function Ha(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const o = Ua(a, e);
  let d = "";
  for (let i = 0; i < o.length; i++)
    d += String.fromCharCode(o[i]);
  return typeof btoa < "u" ? btoa(d) : typeof Buffer < "u" ? Buffer.from(o).toString("base64") : "";
}
function za(t, e = "ashlar-ashlar") {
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
    const d = Ua(o, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(d);
    if (typeof Buffer < "u")
      return Buffer.from(d).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Wa(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, o = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: o };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function Yi(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Wa(e);
  return n.codec === "base64" ? Pa(t) : n.codec === "xor" ? Ha(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => Fa(a, n.shift));
}
function on(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Wa(e);
  return n.codec === "base64" ? Ba(t) : n.codec === "xor" ? za(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => Fa(a, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const l = i[e];
    l && l.deobfuscate();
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
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((m) => !this.dom.contains(m.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const m = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(h) {
          return h.parentElement && h.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; m.nextNode(); )
        this._originalTextNodes.push({
          node: m.currentNode,
          raw: m.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), r = parseInt(s, 10), c = isNaN(r) ? 13 : r, f = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), g = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let u = "rot";
    f === "xor" || f === "base64" ? u = f : g && (u = "xor");
    const p = g || "ashlar-ashlar", b = { codec: u, shift: c, key: p };
    if (this._originalTextNodes)
      for (let m = 0; m < this._originalTextNodes.length; m++) {
        const h = this._originalTextNodes[m];
        h.node && h.raw && h.raw.length > 0 && (h.node.nodeValue = on(h.raw, b));
      }
    if (i && this._originalHref) {
      const m = on(this._originalHref, b);
      this.dom.setAttribute("href", m);
    }
    q(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: u,
      shift: c,
      key: u === "xor" ? p : null
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const l = this._originalTextNodes[i];
          l.node && l.raw && (l.node.nodeValue = l.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const d = V(t, e, o, "ashlar-obfuscator", {
    attributes: a
  });
  d.obfuscate = Yi, d.deobfuscate = on, d.utf8ToBase64 = Pa, d.base64ToUtf8 = Ba, d.xorObfuscate = Ha, d.xorDeobfuscate = za;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function a(l) {
    return l.isContentEditable ? !1 : (l.protocol === "http:" || l.protocol === "https:") && l.hostname !== window.location.hostname;
  }
  function o(l) {
    return ((l.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function d(l) {
    return this.dom = l, this._added = null, this.sync(), this;
  }
  d.prototype.sync = function() {
    const l = a(this.dom);
    l && !this._added ? this._decorate() : !l && this._added && this._restore();
  }, d.prototype._decorate = function() {
    const l = this.dom;
    if (l.getAttribute("data-ashlar-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((c) => !l.relList.contains(c)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = o(l), this._added = { target: l.getAttribute("target"), rel: s, hint: r }, l.target = "_blank", l.relList.add(...s), l.appendChild(r), l.setAttribute("data-ashlar-external-link", "processed"), q(l, "ashlar-external-links:processed", {
      link: l,
      href: l.href
    });
  }, d.prototype._restore = function() {
    const l = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? l.removeAttribute("target") : l.setAttribute("target", s.target), l.relList.remove(...s.rel), l.relList.length || l.removeAttribute("rel"), l.removeAttribute("data-ashlar-external-link"));
  }, d.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = V(t, e, d, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(l) {
      l[e].sync();
    }
  });
  i.process = function(l) {
    const s = l || document.body;
    i(s);
    for (const r of s.querySelectorAll(t)) r[e].sync();
  }, ee(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const l of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      l.textContent = o(l.parentElement);
  }), vt(function() {
    document.body.addEventListener("click", function(l) {
      const s = l.target.closest("a, area");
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
  function o(h) {
    n && (n.textContent = h, n.classList.add("ashlar-link-status--visible"));
  }
  function d() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(h, _) {
    if (_.target.closest("a, button, input, select, textarea")) return;
    const A = h.querySelector("a");
    if (!A) return;
    const T = A.getAttribute("href");
    if (!T || !zt(T, "href")) return;
    if (_.ctrlKey || _.metaKey || _.button === 1) {
      window.open(T, "_blank", "noopener,noreferrer");
      return;
    }
    Y(h, "ashlar-link:navigate", { target: h, href: T, link: A }).defaultPrevented || A.click();
  }
  function l(h) {
    const _ = h.querySelector("a");
    if (!_) return;
    const A = _.getAttribute("href");
    A && o(A);
  }
  function s() {
    d();
  }
  function r(h) {
    h[e + "Row"] || !h.querySelector("a") || (h[e + "Row"] = !0, h._ashlarLinkClick = function(A) {
      i(h, A);
    }, h._ashlarLinkEnter = function() {
      l(h);
    }, h.addEventListener("click", h._ashlarLinkClick), h.addEventListener("mouseenter", h._ashlarLinkEnter), h.addEventListener("mouseleave", s));
  }
  function c(h) {
    h[e + "Row"] && (h._ashlarLinkClick && h.removeEventListener("click", h._ashlarLinkClick), h._ashlarLinkEnter && h.removeEventListener("mouseenter", h._ashlarLinkEnter), h.removeEventListener("mouseleave", s), delete h._ashlarLinkClick, delete h._ashlarLinkEnter, delete h[e + "Row"]);
  }
  function f(h) {
    if (!h[e + "Init"]) return;
    const _ = h.tagName;
    if (_ === "TABLE" || _ === "TBODY") {
      const A = _ === "TABLE" && h.querySelector("tbody") || h;
      for (const T of A.querySelectorAll("tr"))
        c(T);
    } else
      c(h);
    delete h[e + "Init"];
  }
  function g(h) {
    if (h[e + "Init"]) return;
    h[e + "Init"] = !0;
    const _ = h.tagName;
    if (_ === "TABLE" || _ === "TBODY") {
      const A = _ === "TABLE" && h.querySelector("tbody") || h;
      for (const T of A.querySelectorAll("tr"))
        r(T);
    } else
      r(h);
  }
  function u(h) {
    h.hasAttribute && h.hasAttribute(t) && g(h);
    const _ = h.querySelectorAll ? h.querySelectorAll("[" + t + "]") : [];
    for (const A of _)
      g(A);
  }
  function p() {
    vt(function() {
      _e({
        query: "[" + t + "]",
        onInit: function(h) {
          u(h);
        },
        onSubtreeChange: function(h, _) {
          for (let A = 0; A < _.addedNodes.length; A++) {
            const T = _.addedNodes[A];
            if (T.nodeType === 1) {
              if (T.tagName === "TR")
                r(T);
              else if (T.querySelectorAll) {
                const x = T.querySelectorAll("tr");
                for (let y = 0; y < x.length; y++)
                  r(x[y]);
              }
            }
          }
        }
      }), Wt([t], function(h) {
        h.hasAttribute && h.hasAttribute(t) ? u(h) : f(h);
      });
    }, "ashlar-link");
  }
  function b(h) {
    u(h);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: b, destroy: f });
  function m() {
    a(), p(), b(document.body);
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
  function a(o) {
    if (o[e]) return o[e];
    if (!(!o || o.tagName !== "A" && o.tagName !== "BUTTON"))
      return o[e] = this, this.dom = o, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(o) {
    if (this.dom.tagName === "A" && (o.ctrlKey || o.metaKey || o.shiftKey || o.altKey || o.button !== 0))
      return;
    let d = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (d || (d = (this.dom.getAttribute("href") || "").trim()), !d || d === "#")
      return;
    !d.startsWith("#") && !d.startsWith(".") && !d.startsWith("[") && (d = "#" + d);
    let i = null;
    try {
      i = document.querySelector(d);
    } catch {
      const p = d.replace(/^#/, "");
      i = document.getElementById(p);
    }
    if (!i) return;
    o.preventDefault();
    const l = this.dom.getAttribute("data-ashlar-scroll-set");
    if (l) {
      const u = l.indexOf(":");
      if (u !== -1) {
        const p = l.slice(0, u).trim(), b = l.slice(u + 1).trim();
        try {
          const m = document.querySelector(p);
          m && (m.value = b, m.dispatchEvent(new Event("input", { bubbles: !0 })), m.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if (Y(this.dom, "ashlar-scroll:before-scroll", {
      target: i,
      link: this.dom,
      href: d
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", c = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (i.scrollIntoView({ behavior: r, block: c }), Dt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", d);
      } catch {
      }
    const g = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (g !== "false" && g !== "0") {
      const u = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), p = isNaN(u) ? 450 : u;
      window.setTimeout(function() {
        let b = null;
        if (g && g !== "true" && g !== "1")
          try {
            b = document.querySelector(g);
          } catch {
          }
        b || (b = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !b && i.getAttribute("tabindex") !== null && (b = i), b && typeof b.focus == "function" && b.focus({ preventScroll: !0 });
      }, p);
    }
    q(this.dom, "ashlar-scroll:scrolled", {
      target: i,
      link: this.dom,
      href: d
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, V(t, e, a, "ashlar-scroll", {
    attributes: n
  });
})();
function Ji(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function Zi(t) {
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
    "data-ashlar-scrollspy": { effect: l, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, o = "0px 0px -60% 0px";
  function d(s) {
    if (s[e]) return s[e];
    s[e] = this, this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const r = s.querySelectorAll('a[href^="#"]');
    for (let f = 0; f < r.length; f++) {
      const g = Zi(r[f].getAttribute("href")), u = g ? document.getElementById(g) : null;
      u && (this._links.has(g) || (this._links.set(g, []), this._sections.push(u), this._geometry.set(g, { inZone: !1, fullyVisible: !1 })), this._links.get(g).push(r[f]));
    }
    if (this._sections.sort(Pr), i(this, this._committed, !0), !this._sections.length) return this;
    const c = this;
    this._zone = new IntersectionObserver(function(f) {
      for (let g = 0; g < f.length; g++)
        c._geometry.get(f[g].target.id).inZone = f[g].isIntersecting;
      c._update();
    }, { rootMargin: o, threshold: 0 }), this._end = new IntersectionObserver(function(f) {
      for (let g = 0; g < f.length; g++)
        c._geometry.get(f[g].target.id).fullyVisible = f[g].intersectionRatio >= 0.98;
      c._update();
    }, { threshold: [0.98, 1] });
    for (let f = 0; f < this._sections.length; f++) this._zone.observe(this._sections[f]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  d.prototype._update = function() {
    const s = this, r = Ji(this._sections.map(function(c) {
      const f = s._geometry.get(c.id);
      return { id: c.id, inZone: f.inZone, fullyVisible: f.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, d.prototype.destroy = function() {
    this.dom[e] === this && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(s, r, c) {
    const f = r ? s._links.get(r) : null;
    if (f)
      for (let g = 0; g < f.length; g++)
        c ? f[g].setAttribute("aria-current", n) : f[g].removeAttribute("aria-current");
  }
  function l(s) {
    const r = s[e];
    if (!r) return;
    const c = r._committed, f = s.getAttribute(t) || "";
    if (f === c) return;
    if (Y(s, "ashlar-scrollspy:before-change", { from: c, to: f }).defaultPrevented) {
      s.setAttribute(t, c);
      return;
    }
    i(r, c, !1), i(r, f, !0), r._committed = f;
    const u = f ? r._links.get(f) : null;
    q(s, "ashlar-scrollspy:change", { from: c, to: f, link: u ? u[0] : null });
  }
  V(t, e, d, "ashlar-scrollspy", {
    attributes: a
  });
})();
function ts(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function es(t, e, n, a) {
  const d = t != null && String(t).trim() !== "" ? String(t).trim() : Vn(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(d)) return null;
  const i = d.indexOf(".");
  return {
    value: parseFloat(d),
    decimals: i === -1 ? 0 : d.length - i - 1
  };
}
function ns(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * ts(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: p, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = et(n), o = /* @__PURE__ */ new Set();
  let d = null;
  function i(b) {
    for (let m = 0; m < b.length; m++) {
      const h = b[m];
      if (!h.isIntersecting) continue;
      const _ = h.target[e];
      s(_, h.target), _ && _._run();
    }
  }
  function l(b) {
    d || (d = new IntersectionObserver(i, { threshold: 0.4 })), o.add(b), d.observe(b.dom);
  }
  function s(b, m) {
    b && o.delete(b), d && d.unobserve(m), d && o.size === 0 && (d.disconnect(), d = null);
  }
  function r(b) {
    return b.getAttribute(t) === "done" ? "done" : "idle";
  }
  const c = /* @__PURE__ */ new Set();
  let f = !1;
  function g() {
    ee(), !f && (f = !0, document.addEventListener("ashlar-core:locale-change", function() {
      c.forEach(function(b) {
        b._onLocaleChange();
      });
    }));
  }
  function u(b) {
    return this.dom = b, tt(this, b, a), this.isRunning = !1, this._frame = 0, this._authored = b.textContent, this._parsed = this._target(), this._committed = r(b), c.add(this), g(), this._committed === "idle" && this._arm(), this;
  }
  u.prototype._target = function() {
    const b = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), m = pe(nt(this.dom));
    return es(b, this._authored, m.groupSep, m.decimalSep);
  }, u.prototype._onLocaleChange = function() {
    const b = this._target() || this._parsed;
    if (!b) return;
    this._parsed = b;
    const m = ot(b.value, nt(this.dom), { maxDecimals: b.decimals });
    this._authored = m, this.isRunning || (this.dom.textContent = m);
  }, u.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const b = this._target();
      b && (this._parsed = b);
    }
    l(this);
  }, u.prototype._run = function() {
    const b = this.dom, m = this._target() || this._parsed;
    if (!m) {
      b.setAttribute(t, "done");
      return;
    }
    if (this._parsed = m, Y(b, "ashlar-count:before-start", { value: m.value }).defaultPrevented || te() || !(this.duration > 0)) {
      b.setAttribute(t, "done");
      return;
    }
    const _ = this, A = this.duration, T = performance.now();
    this.isRunning = !0, q(b, "ashlar-count:start", { value: m.value });
    function x(y) {
      if (!document.body.contains(b)) {
        _.isRunning = !1, _._frame = 0;
        return;
      }
      const v = (y - T) / A;
      if (v >= 1) {
        _._frame = 0, b.setAttribute(t, "done");
        return;
      }
      b.textContent = ot(ns(m.value, v, m.decimals), nt(b), { maxDecimals: m.decimals }), _._frame = requestAnimationFrame(x);
    }
    this._frame = requestAnimationFrame(x);
  }, u.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, u.prototype.destroy = function() {
    this.dom[e] && (c.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function p(b) {
    const m = b[e];
    if (!m) return;
    const h = r(b);
    if (h === m._committed) return;
    if (m._committed = h, h === "idle") {
      m._arm();
      return;
    }
    s(m, b), m._stop(), b.textContent = m._authored;
    const _ = m._target();
    q(b, "ashlar-count:done", { value: _ ? _.value : null });
  }
  V(t, e, u, "ashlar-count", {
    attributes: n
  });
})();
function rs(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function as(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: p, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, o = "cubic-bezier(0.2, 0.7, 0.2, 1)", d = 90, i = 450, l = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let r = null;
  function c(b) {
    let m = 0;
    for (let h = 0; h < b.length; h++) {
      const _ = b[h], A = _.target[e];
      if (A) {
        if (A._committed === "auto") {
          const T = _.boundingClientRect, x = rs(T.top, T.bottom, window.innerHeight);
          x === "shown" && g(A), A._quiet = x === "shown", _.target.setAttribute(t, x);
          continue;
        }
        _.isIntersecting && (A._delay = as(m++, d, i), _.target.setAttribute(t, "shown"));
      }
    }
  }
  function f(b) {
    r || (r = new IntersectionObserver(c, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(b), r.observe(b.dom);
  }
  function g(b) {
    s.delete(b) && (r && r.unobserve(b.dom), r && s.size === 0 && (r.disconnect(), r = null));
  }
  function u(b) {
    this.dom = b, this._animation = null, this._delay = 0, this._quiet = !1;
    const m = b.getAttribute(t);
    return this._committed = m === "idle" || m === "shown" ? m : "auto", te() && this._committed !== "shown" ? (this._committed = "shown", b.setAttribute(t, "shown"), this) : (this._committed !== "shown" && f(this), this);
  }
  u.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || te()) return;
    const b = this;
    this._animation = this.dom.animate(l, {
      duration: a,
      delay: this._delay,
      easing: o,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      b._animation = null;
    };
  }, u.prototype.destroy = function() {
    this.dom[e] && (g(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function p(b) {
    const m = b[e];
    if (!m) return;
    const h = b.getAttribute(t) === "idle" ? "idle" : "shown";
    if (h === m._committed) return;
    if (h === "idle") {
      m._animation && m._animation.cancel(), m._animation = null, m._committed = "idle", f(m);
      return;
    }
    if (m._quiet) {
      m._quiet = !1, m._committed = "shown";
      return;
    }
    if (Y(b, "ashlar-reveal:before-show", { target: b }).defaultPrevented) {
      b.setAttribute(t, "idle");
      return;
    }
    g(m), m._committed = "shown", m._play(), m._delay = 0, q(b, "ashlar-reveal:show", { target: b });
  }
  V(t, e, u, "ashlar-reveal", {
    attributes: n
  });
})();
function is(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const d = t.chars - 1;
    return d <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: d, phase: "erase" }, wait: n.erase };
  }
  const o = t.chars + 1;
  return o >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: o, phase: "type" }, wait: n.type };
}
function ss(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: l, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = et(n), o = 350, d = 300;
  function i(s) {
    this.dom = s, tt(this, s, a), this._items = [];
    for (let c = 0; c < s.children.length; c++)
      s.children[c].tagName === "LI" && this._items.push(s.children[c]);
    if (this._texts = this._items.map(function(c) {
      return c.textContent;
    }), this._lengths = this._texts.map(function(c) {
      return Array.from(c).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || te(), this._inert) return this;
    this._state = { index: 0, chars: this._lengths[0], phase: "hold" }, this._render();
    const r = this;
    return this._onHold = function() {
      r._held = !0;
    }, this._onRelease = function(c) {
      c.type === "focusout" && s.contains(c.relatedTarget) || (r._held = !1);
    }, s.addEventListener("pointerenter", this._onHold), s.addEventListener("pointerleave", this._onRelease), s.addEventListener("focusin", this._onHold), s.addEventListener("focusout", this._onRelease), this._committed = s.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (s.getAttribute(t) !== "running" && s.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  i.prototype._timing = function() {
    const s = this.speed;
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: o };
  }, i.prototype._render = function() {
    const s = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const c = this._items[r];
      r === s.index ? (c.removeAttribute("hidden"), c.textContent = ss(this._texts[r], s.chars)) : (c.setAttribute("hidden", ""), c.textContent = this._texts[r]);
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
    const s = is(this._state, this._lengths, this._timing());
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
  function l(s) {
    const r = s[e];
    if (!r || r._inert) return;
    const c = r._committed, f = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (f === c) return;
    const g = f === "paused";
    if ((g ? Y(s, "ashlar-typewriter:before-pause", { index: r._state.index }) : Y(s, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      s.setAttribute(t, c);
      return;
    }
    r._committed = f, r._complete(), g ? q(s, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(s, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  V(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function os(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function o(i) {
    this.dom = i, this._originals = [];
    for (let s = 0; s < i.children.length; s++)
      i.children[s].tagName === "LI" && this._originals.push(i.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || te(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const l = this;
    return this._resize = new ResizeObserver(function() {
      l._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  o.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, l = this.dom.scrollWidth / i, s = os(l, this.dom.parentElement.clientWidth);
    for (let r = i; r < s; r++)
      for (let c = 0; c < this._originals.length; c++) {
        const f = this._originals[c].cloneNode(!0);
        f.setAttribute(n, ""), f.setAttribute("aria-hidden", "true"), f.setAttribute("inert", "");
        const g = f.querySelectorAll("[id]");
        for (let u = 0; u < g.length; u++) g[u].removeAttribute("id");
        f.removeAttribute("id"), this.dom.appendChild(f), this._clones.push(f);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let i = 0; i < this._clones.length; i++) this._clones[i].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function d(i) {
    const l = i[e];
    if (!l || l._inert) return;
    const s = l._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === s) return;
    const c = r === "paused";
    if ((c ? Y(i, "ashlar-marquee:before-pause", { target: i }) : Y(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, s);
      return;
    }
    l._committed = r, c ? q(i, "ashlar-marquee:pause", { target: i }) : q(i, "ashlar-marquee:resume", { target: i });
  }
  V(t, e, o, "ashlar-marquee", {
    attributes: a
  });
})();
const ce = ["Ctrl", "Alt", "Shift", "Meta"], ls = {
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
function Ka(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = ls[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function ja(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let o = "";
  for (let i = 0; i < n.length; i++) {
    const l = Ka(n[i]);
    if (!l) return "";
    if (ce.indexOf(l) !== -1) {
      a.add(l);
      continue;
    }
    if (o) return "";
    o = l;
  }
  if (!o) return "";
  const d = [];
  for (let i = 0; i < ce.length; i++)
    a.has(ce[i]) && d.push(ce[i]);
  return d.push(o), d.join("+");
}
function cs(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let o = 0; o < n.length; o++) {
    const d = ja(n[o]);
    d && a.indexOf(d) === -1 && a.push(d);
  }
  return a;
}
function ds(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : ja(a ? a + "+" + n : n);
}
function us(t) {
  if (!t) return "";
  const e = Ka(t.key);
  if (!e || ce.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function hs(t) {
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
function fs(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const o = String(e.tagName || "").toLowerCase();
  return o === "button" ? a === "Enter" || a === "Space" : o === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", o = "data-ashlar-key-modifier", d = "data-ashlar-key-for", i = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function l(_) {
    const A = _[e];
    if (A) {
      if (!_.hasAttribute(t)) {
        A.destroy();
        return;
      }
      A.sync();
    }
  }
  function s(_) {
    const A = _[i];
    A && !_.hasAttribute(d) && A.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: l, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: l, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: l, description: "Permits shortcut execution even when focused inside an editable input" }
  }, c = {
    "data-ashlar-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, f = /* @__PURE__ */ new Set();
  let g = null;
  function u() {
    g || (g = function(_) {
      if (_.defaultPrevented || _.isComposing || _.repeat) return;
      const A = us(_);
      if (!A) return;
      const T = ei(_.target), x = document.querySelectorAll("[" + t + "], [" + d + "]");
      let y = null, v = !1, S = !1;
      for (let M = 0; M < x.length; M++) {
        const N = x[M], k = N[e] || N[i];
        if (!k || !k.matches(A) || T && !k.allowsInput()) continue;
        const E = k.resolveTarget(), w = hs(E);
        if (!(!w || !ni(E, w))) {
          if (fs(_, E, w, A)) {
            S = !0;
            continue;
          }
          y ? v = !0 : y = { host: N, target: E, action: w };
        }
      }
      if (S || !y) return;
      v && j('[ashlar-key] Duplicate active shortcut "' + A + '"; first DOM match wins.');
      const L = {
        source: y.host,
        target: y.target,
        action: y.action,
        key: A,
        event: _
      };
      Y(y.host, "ashlar-key:before-trigger", L).defaultPrevented || (_.preventDefault(), y.target[y.action](), q(y.host, "ashlar-key:trigger", L));
    }, document.addEventListener("keydown", g));
  }
  function p() {
    f.size > 0 || !g || (document.removeEventListener("keydown", g), g = null);
  }
  function b(_) {
    return this.dom = _, this.shortcuts = [], f.add(this), this.sync(), u(), this;
  }
  b.prototype.sync = function() {
    this.shortcuts = cs(this.dom.getAttribute(t));
  }, b.prototype.matches = function(_) {
    return this.shortcuts.indexOf(_) !== -1;
  }, b.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, b.prototype.resolveTarget = function() {
    const _ = this.dom.getAttribute(n);
    return _ ? h(_, n) : this.dom;
  }, b.prototype.destroy = function() {
    this.dom[e] && (f.delete(this), delete this.dom[e], p());
  };
  function m(_) {
    return this.dom = _, f.add(this), u(), this;
  }
  m.prototype._modifierContext = function() {
    return this.dom.closest("[" + o + "], [data-ashlar-key-map]");
  }, m.prototype.shortcut = function() {
    const _ = this._modifierContext(), A = _ && (_.getAttribute(o) || _.getAttribute("data-ashlar-key-map")) || "";
    return ds(A, this.dom.textContent);
  }, m.prototype.matches = function(_) {
    return this.shortcut() === _;
  }, m.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const _ = this._modifierContext();
    return !!(_ && _.hasAttribute(a));
  }, m.prototype.resolveTarget = function() {
    return h(this.dom.getAttribute(d), d);
  }, m.prototype.destroy = function() {
    this.dom[i] && (f.delete(this), delete this.dom[i], p());
  };
  function h(_, A) {
    if (!_) return null;
    try {
      const T = document.querySelector(_) || document.getElementById(_);
      return T || j("[ashlar-key] Target not found for " + A + ' selector or ID "' + _ + '".'), T;
    } catch {
      const x = document.getElementById(_);
      return x || (j("[ashlar-key] Invalid " + A + ' selector "' + _ + '".'), null);
    }
  }
  V(t, e, b, "ashlar-key", {
    attributes: r
  }), V(d, i, m, "ashlar-key-for", {
    attributes: c
  });
})();
function ps(t, e, n = 100) {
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
    const l = i[e];
    l && d.call(l);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function o(i) {
    return this.dom = i, this._parentObserver = null, d.call(this), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function d() {
    const i = this.dom.getAttribute("data-ashlar-progress"), l = this.dom.parentElement, s = l ? l.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), c = ps(r, s, 100), f = fa(i, c);
    this.dom.style.width = f.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(f.min)), this.dom.setAttribute("aria-valuemax", String(f.max)), this.dom.setAttribute("aria-valuenow", String(f.clampedValue)), q(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: f.value,
      max: f.max,
      percentage: f.percentage
    });
  }
  V(
    t,
    e,
    o,
    "ashlar-progress",
    {
      attributes: a
    }
  ), Wt(["data-ashlar-progress-max"], function(i) {
    const l = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let s = 0; s < l.length; s++) {
      const r = l[s][e];
      r && d.call(r);
    }
  });
})();
function Va(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function ms(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let o = 0; o < a.length; o++) {
    const d = e[a[o]];
    let i = "";
    if (d.col !== null && d.col !== void 0 ? i = t[d.col] || "" : d.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(d.attr) || ""), !Ye(i, d.values))
      return !1;
  }
  return !0;
}
function vr(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const o = e.getAttribute("data-ashlar-filter-col");
    if (o !== null && !isNaN(parseInt(o, 10)))
      return parseInt(o, 10);
    if (typeof e.closest == "function") {
      const d = e.closest("th");
      if (d && typeof d.cellIndex == "number")
        return d.cellIndex;
      const i = e.closest("[data-ashlar-popover], [id]");
      if (i && i.id) {
        const l = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (l && typeof l.querySelector == "function") {
          const s = l.querySelector('[data-ashlar-popover-for="' + i.id + '"]');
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
    const o = t.querySelectorAll("thead th, tr:first-child th"), d = String(n).trim().toLowerCase();
    for (let i = 0; i < o.length; i++) {
      const l = o[i], s = l.getAttribute("data-ashlar-table-filter-col") || l.getAttribute("data-ashlar-filter-col") || l.getAttribute("data-ashlar-filter-key") || l.getAttribute("data-ashlar-table-col") || l.getAttribute("data-ashlar-col") || l.getAttribute("data-ashlar-field");
      if (s && s.trim().toLowerCase() === d)
        return typeof l.cellIndex == "number" ? l.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, l = i && i.id || e.id || null;
      if (l)
        for (let s = 0; s < o.length; s++) {
          const r = o[s];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + l + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : s;
        }
    }
    for (let i = 0; i < o.length; i++) {
      const l = o[i], r = Array.from(l.childNodes || []).filter((f) => f.nodeType === 3), c = (r.length > 0 ? r.map((f) => f.textContent.trim()).join(" ") : l.textContent || "").trim().toLowerCase();
      if (c && c === d)
        return typeof l.cellIndex == "number" ? l.cellIndex : i;
    }
  }
  return null;
}
function gs(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    !e && o.key && (e = o.key), o.checked && !o.isReset && o.value && n.push(o.value);
  }
  return { key: e, values: n };
}
function _s(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Ar(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
const Ga = "..";
function qn(t) {
  return t == null ? "" : String(t).trim();
}
function ys(t, e) {
  const n = qn(t), a = qn(e);
  return !n && !a ? null : n + Ga + a;
}
function ie(t) {
  const e = { min: "", max: "" };
  if (!t || typeof t != "string") return e;
  const n = t.split(Ga);
  return n.length !== 2 ? e : { min: n[0].trim(), max: n[1].trim() };
}
function Er(t, e) {
  const n = qn(t);
  if (!n) return null;
  if (e === "date") {
    const o = st(n);
    return o ? new Date(o.getFullYear(), o.getMonth(), o.getDate()).getTime() : null;
  }
  const a = Number(n);
  return Number.isFinite(a) ? a : null;
}
function bs(t, e, n, a, o) {
  let d = Er(t, n), i = Er(e, n);
  if (d !== null && i !== null && d > i) {
    const r = d;
    d = i, i = r;
  }
  if (n === "date") {
    const r = a === "ms" ? 1 : 1e3;
    let c = "";
    if (i !== null) {
      const f = new Date(i), g = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1).getTime();
      c = String(Math.floor(g / r) - 1);
    }
    return { min: d === null ? "" : String(Math.floor(d / r)), max: c };
  }
  const l = Number.isFinite(o) && o > 0 ? o : 1, s = (r) => r === null ? "" : String(Number((r * l).toPrecision(15)));
  return { min: s(d), max: s(i) };
}
function ws(t, e, n, a) {
  const o = t || { key: e, values: ["", ""], state: null }, d = o.key !== e || Va(o.values, n), i = o.values[0] !== "" || o.values[1] !== "";
  return {
    changed: d || o.state !== a,
    boundsChanged: d,
    reset: d && i && n[0] === "" && n[1] === ""
  };
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", o = "data-ashlar-filter-hide", d = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", l = "data-ashlar-hash", s = "data-ashlar-query", r = "data-ashlar-filter-values", c = "data-ashlar-filter-target", f = "data-ashlar-filter-range", g = "data-ashlar-filter-unit", u = "data-ashlar-filter-scale", p = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function b(k, E) {
    return k.hasAttribute(E) ? k.getAttribute(E) === "date" ? "date" : "number" : null;
  }
  const m = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: Z, fallback: null, effect: N, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: N, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: N, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: N, description: "Encoded active filter values, present only while the root is active (checkbox root: comma-joined; range root: min..max in typed units)" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" },
    "data-ashlar-filter-range": { prop: "rangeType", type: "enum", values: ["number", "date"], fallback: "number", read: b, effect: N, description: "Marks a range root whose two inputs are named field[min] and field[max]; value sets how typed bounds are read" },
    "data-ashlar-filter-unit": { prop: "rangeUnit", type: "enum", values: ["s", "ms"], fallback: "s", effect: N, description: "Timestamp unit of the record field for a date range" },
    "data-ashlar-filter-scale": { prop: "rangeScale", type: "float", fallback: 1, effect: N, description: "Multiplier from typed value to record value for a number range (1048576 for MB to bytes)" }
  }, h = et(m);
  function _(k) {
    if (!k.hasAttribute(s)) return null;
    const E = k.getAttribute(s);
    if (E && E.trim() !== "") return E.trim();
    const w = k.getAttribute(i);
    if (w && isNaN(parseInt(w, 10))) return w.trim();
    const C = k.querySelector("[" + n + "]");
    if (C) {
      const D = C.getAttribute(n);
      if (D && D.trim() !== "") return D.trim();
    }
    const R = v(k).field;
    return R || Pt(k, "filter");
  }
  function A(k) {
    return k.hasAttribute(d) || !k.getAttribute(a);
  }
  function T(k) {
    const E = k.dom.querySelectorAll("[" + n + "]"), w = [];
    for (let R = 0; R < E.length; R++) {
      const D = E[R];
      w.push({
        key: D.getAttribute(n),
        value: D.getAttribute(a) || "",
        checked: D.checked,
        isReset: A(D)
      });
    }
    const C = gs(w);
    return { key: C.key, values: C.values, targetId: k.targetId };
  }
  function x(k, E, w) {
    const C = k.querySelectorAll("[" + n + "]"), R = Array.isArray(w) && w.length > 0;
    for (let D = 0; D < C.length; D++) {
      const F = C[D];
      A(F) ? F.checked = !R : R && F.getAttribute(n) === E && w.indexOf(F.getAttribute(a)) !== -1 ? F.checked = !0 : F.checked = !1;
    }
  }
  function y(k) {
    const E = { field: null, min: null, max: null }, w = k.querySelectorAll("[name]");
    for (let C = 0; C < w.length; C++) {
      const R = Xe(w[C].getAttribute("name"));
      R && (E.field === null && (E.field = R.field), R.field === E.field && (E[R.bound] = w[C]));
    }
    return E;
  }
  function v(k) {
    const E = y(k), w = (C) => C ? String(C.value || "").trim() : "";
    return { field: E.field, min: w(E.min), max: w(E.max) };
  }
  function S(k, E) {
    const w = y(k.dom);
    k._writingRange = !0;
    try {
      w.min && w.min.value !== E.min && (w.min.value = E.min), w.max && w.max.value !== E.max && (w.max.value = E.max);
    } finally {
      k._writingRange = !1;
    }
  }
  function L(k) {
    this.dom = k, tt(this, k, h);
    const E = k.getAttribute(i);
    this.colIndex = E !== null ? parseInt(E, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = Lt(k, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = _(k), this.queryEnabled = !!this.queryParam;
    const w = this, C = Ht(function() {
      w._destroyed || w._render();
    });
    this._queueRender = C;
    const R = Ht(function() {
      !w._destroyed && !w._delegated && w._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = R;
    function D() {
      if (!w.targetId) return;
      const P = document.getElementById(w.targetId);
      P && !P.hasAttribute(c) && P.setAttribute(c, w.targetId);
    }
    if (this._ensureTargetMarked = D, D(), pt(function() {
      w._destroyed || D();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (w._destroyed || !w.hashEnabled) return;
      if (w.dom.hasAttribute(f)) {
        S(w, ie(ct(w.nsKey))), w._render();
        return;
      }
      const P = ct(w.nsKey), U = vn(P);
      U && U.key && U.values.length > 0 ? x(w.dom, U.key, U.values) : x(w.dom, null, []), w._render();
    }, this._onPopState = function() {
      if (w._destroyed || !w.queryEnabled) return;
      if (w.dom.hasAttribute(f)) {
        S(w, ie(Tt(w.queryParam))), w._render();
        return;
      }
      const P = Tt(w.queryParam), U = Sn(P), z = w.dom.querySelector("[" + n + "]"), K = z ? z.getAttribute(n) : w.queryParam;
      x(w.dom, K, U), w._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), k.hasAttribute(f)) {
      let P = ie(this.hashEnabled ? ct(this.nsKey) : this.queryEnabled ? Tt(this.queryParam) : null);
      !P.min && !P.max && (P = ie(k.getAttribute(r))), (P.min || P.max) && S(this, P);
      const U = v(k);
      return (U.min || U.max || k.hasAttribute(r)) && pt(function() {
        w._destroyed || w._render();
      }), this;
    }
    let F = !1;
    if (this.hashEnabled) {
      const P = ct(this.nsKey), U = vn(P);
      U && U.key && U.values.length > 0 && (x(k, U.key, U.values), pt(function() {
        w._destroyed || w._render();
      }), F = !0);
    } else if (this.queryEnabled) {
      const P = Tt(this.queryParam), U = Sn(P);
      if (U.length > 0) {
        const z = k.querySelector("[" + n + "]"), K = z ? z.getAttribute(n) : w.queryParam;
        x(k, K, U), pt(function() {
          w._destroyed || w._render();
        }), F = !0;
      }
    }
    if (!F) {
      const P = Ar(k.getAttribute(r));
      if (P.length > 0) {
        const U = k.querySelector("[" + n + "]"), z = U ? U.getAttribute(n) : null;
        z && (x(k, z, P), pt(function() {
          w._destroyed || w._render();
        }), F = !0);
      }
    }
    if (!F) {
      const P = k.querySelectorAll("[" + n + "]");
      for (let U = 0; U < P.length; U++)
        if (P[U].checked && !A(P[U])) {
          pt(function() {
            w._destroyed || w._render();
          }), F = !0;
          break;
        }
    }
    if (!F && k.hasAttribute(r)) {
      const P = T(this);
      this._lastSnapshot = { key: P.key, values: P.values.slice() }, k.removeAttribute(r);
    }
    return this;
  }
  L.prototype._attachHandlers = function() {
    const k = this;
    this._onDomChange = function(E) {
      if (k.dom.hasAttribute(f)) {
        k._writingRange || k._queueRender();
        return;
      }
      const w = E.target;
      if (!w || !w.hasAttribute || !w.hasAttribute(n)) return;
      const C = Array.from(k.dom.querySelectorAll("[" + n + "]"));
      if (A(w)) {
        for (let R = 0; R < C.length; R++)
          A(C[R]) || (C[R].checked = !1);
        w.checked = !0, k._queueRender();
        return;
      }
      if (w.checked) {
        for (let D = 0; D < C.length; D++)
          A(C[D]) && (C[D].checked = !1);
        let R = !1;
        for (let D = 0; D < C.length; D++)
          if (A(C[D])) {
            R = !0;
            break;
          }
        if (R) {
          let D = !0;
          for (let F = 0; F < C.length; F++)
            if (!A(C[F]) && !C[F].checked) {
              D = !1;
              break;
            }
          if (D)
            for (let F = 0; F < C.length; F++)
              A(C[F]) ? C[F].checked = !0 : C[F].checked = !1;
        }
      } else {
        let R = !1;
        for (let D = 0; D < C.length; D++)
          if (!A(C[D]) && C[D].checked) {
            R = !0;
            break;
          }
        if (!R)
          for (let D = 0; D < C.length; D++)
            A(C[D]) && (C[D].checked = !0);
      }
      k._queueRender();
    }, this._onDomInput = function() {
      k.dom.hasAttribute(f) && !k._writingRange && k._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange), this.dom.addEventListener("input", this._onDomInput);
  }, L.prototype._render = function() {
    if (this.dom.hasAttribute(f)) {
      this._renderRange();
      return;
    }
    const k = this, E = T(this), w = _s(E.values);
    w ? this.dom.getAttribute(r) !== w && this.dom.setAttribute(r, w) : this.dom.hasAttribute(r) && this.dom.removeAttribute(r);
    const C = this._lastSnapshot;
    if (!(!C || C.key !== E.key || Va(C.values, E.values))) return;
    E.key === null || E.values.length;
    const D = document.getElementById(k.targetId), F = {
      key: E.key,
      values: E.values.slice(),
      targetId: k.targetId
    };
    q(k.dom, "ashlar-filter:change", F);
    let P = !1;
    D && D !== k.dom && Y(D, "ashlar-filter:change", F).defaultPrevented && (P = !0);
    const U = C && C.values.length > 0, z = E.values.length === 0;
    if (U && z) {
      const K = { targetId: k.targetId };
      q(k.dom, "ashlar-filter:reset", K), D && D !== k.dom && q(D, "ashlar-filter:reset", K);
    }
    if (this._lastSnapshot = { key: E.key, values: E.values.slice() }, this.hashEnabled) {
      const K = ca(E.key, E.values);
      gt(this.nsKey, K);
    } else if (this.queryEnabled) {
      const K = ua(E.values), $ = this.queryParam || E.key;
      $ && fe($, K);
    }
    this._delegated = P, !P && k._applyDomFilter(D);
  }, L.prototype._renderRange = function() {
    const k = v(this.dom), E = bs(k.min, k.max, this.rangeType, this.rangeUnit, this.rangeScale), w = ys(E.min === "" ? "" : k.min, E.max === "" ? "" : k.max);
    if (w === null ? this.dom.hasAttribute(r) && this.dom.removeAttribute(r) : this.dom.getAttribute(r) !== w && this.dom.setAttribute(r, w), !k.field) return;
    const C = [E.min, E.max], R = ws(this._lastSnapshot, k.field, C, w);
    if (R.changed) {
      if (this._lastSnapshot = { key: k.field, values: C, state: w }, R.boundsChanged) {
        const D = document.getElementById(this.targetId), F = D && D !== this.dom;
        let P = !1;
        const U = [["min", E.min], ["max", E.max]];
        for (let z = 0; z < U.length; z++) {
          const K = { key: k.field + "[" + U[z][0] + "]", values: U[z][1] === "" ? [] : [U[z][1]], targetId: this.targetId };
          q(this.dom, "ashlar-filter:change", K), F && Y(D, "ashlar-filter:change", K).defaultPrevented && (P = !0);
        }
        if (R.reset) {
          const z = { targetId: this.targetId };
          q(this.dom, "ashlar-filter:reset", z), F && q(D, "ashlar-filter:reset", z);
        }
        F && !P && !this._rangeWarned && (this._rangeWarned = !0, j('[ashlar-filter] Range filter "' + k.field + '" needs a data-store source bound to an ashlar-data-coordinator; "' + this.targetId + '" did not claim it.', this.dom));
      }
      this.hashEnabled ? gt(this.nsKey, w) : this.queryEnabled && fe(this.queryParam, w);
    }
  }, L.prototype._applyDomFilter = function(k) {
    const E = k || document.getElementById(this.targetId);
    if (!E) return;
    const w = T(this), C = w.key === null || w.values.length === 0, R = E.tagName === "TABLE" ? E : E.querySelector ? E.querySelector("table") : null;
    if (R)
      this._filterTableRows(w, R);
    else {
      const D = E.children;
      for (let F = 0; F < D.length; F++) {
        const P = D[F], U = C ? null : P.getAttribute("data-" + w.key), z = !C && U !== null && !Ye(U, w.values), K = P.hasAttribute(o);
        z && !K ? P.setAttribute(o, "true") : !z && K && P.removeAttribute(o);
      }
    }
  };
  function I(k) {
    if (!k) return "";
    const E = k.querySelector ? k.querySelector("[data-ashlar-value]") : null;
    return Ct(E || k);
  }
  function M(k) {
    return !!(!k || typeof k != "object" || k.tagName === "TEMPLATE" || typeof k.hasAttribute == "function" && (k.hasAttribute("data-ashlar-sort-exclude") || k.hasAttribute("data-ashlar-table-empty") || k.hasAttribute("hidden")) || k.classList && k.classList.contains("hidden") || k.style && k.style.display === "none");
  }
  L.prototype._filterTableRows = function(k, E) {
    if (!E) {
      const P = document.getElementById(this.targetId);
      if (!P || (E = P.tagName === "TABLE" ? P : P.querySelector ? P.querySelector("table") : null, !E)) return;
    }
    const w = vr(E, this.dom, k.key, this.colIndex), C = k.key || this.dom.getAttribute("data-ashlar-filter-key") || (w !== null ? "col" + w : "attr-filter"), R = k.values;
    p.has(E) || p.set(E, {});
    const D = p.get(E);
    C && R.length > 0 ? D[C] = {
      col: w,
      values: R.slice(),
      attr: "data-" + C
    } : C && delete D[C];
    const F = E.tBodies;
    for (let P = 0; P < F.length; P++) {
      const U = F[P].rows;
      for (let z = 0; z < U.length; z++) {
        const K = U[z];
        if (M(K)) continue;
        const $ = {};
        for (let rt = 0; rt < K.cells.length; rt++)
          $[rt] = I(K.cells[rt]);
        const G = !ms($, D, K), X = K.hasAttribute(o);
        G && !X ? K.setAttribute(o, "true") : !G && X && K.removeAttribute(o);
      }
    }
  }, L.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const k = document.getElementById(this.targetId);
    if (k) {
      const E = k.tagName === "TABLE" ? k : k.querySelector ? k.querySelector("table") : null;
      if (E && !this.dom.hasAttribute(f) && p.has(E)) {
        const w = p.get(E), C = vr(E, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), R = this.dom.getAttribute("data-ashlar-filter-key") || (C !== null ? "col" + C : this.colIndex !== null ? "col" + this.colIndex : null);
        R && w[R] && (delete w[R], this._filterTableRows({ key: null, values: [] }, E)), Object.keys(w).length === 0 && p.delete(E);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && k.removeAttribute(c);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this._onDomInput && (this.dom.removeEventListener("input", this._onDomInput), delete this._onDomInput), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function N(k, E) {
    const w = k[e];
    if (!(!w || w._destroyed))
      if (E === l)
        w.hashEnabled && w._onHashChange && window.removeEventListener("hashchange", w._onHashChange), w.nsKey = Lt(k, "filter"), w.hashEnabled = !!w.nsKey, w.hashEnabled && window.addEventListener("hashchange", w._onHashChange);
      else if (E === s)
        w.queryEnabled && w._onPopState && window.removeEventListener("popstate", w._onPopState), w.queryParam = _(k), w.queryEnabled = !!w.queryParam, w.queryEnabled && window.addEventListener("popstate", w._onPopState);
      else if (E === r) {
        if (k.hasAttribute(f)) {
          S(w, ie(k.getAttribute(r))), w._render();
          return;
        }
        const C = Ar(k.getAttribute(r)), R = k.querySelector("[" + n + "]"), D = R ? R.getAttribute(n) : null;
        D ? (x(k, D, C), w._render()) : k.hasAttribute(r) && k.removeAttribute(r);
      } else E === f || E === g || E === u ? w._render() : E === t && (w.targetId = k.getAttribute(t) || null, w._ensureTargetMarked(), w._render());
  }
  V(t, e, L, "ashlar-filter", {
    attributes: m,
    subtreeQuery: "[" + t + "], [" + c + "]",
    onSubtreeChange: function(k, E) {
      if (E.addedNodes.length === 0 && E.removedNodes.length === 0) return;
      let w = null, C = null;
      if (k.hasAttribute(c) ? (C = k, w = k.getAttribute(c) || k.id) : k.hasAttribute(t) && (w = k.getAttribute(t), C = w ? document.getElementById(w) : null), !w || !C) return;
      const R = document.querySelectorAll("[" + t + '="' + w + '"]');
      for (let D = 0; D < R.length; D++) {
        const F = R[D][e];
        F && !F._destroyed && !F._delegated && T(F).values.length > 0 && F._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(k) {
        return !!Lt(k, "filter") || !!_(k);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", o = "data-ashlar-search-items", d = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", l = "data-ashlar-search-hide", s = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
    "data-ashlar-search": { type: "string", effect: x, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: x, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: x, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: Z, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, f = et(c);
  function g(y) {
    const v = Lt(y, "search");
    if (v) return v;
    if (y.id) {
      const S = document.querySelector("[" + n + '="' + y.id + '"]');
      if (S) {
        const L = Lt(S, "search");
        if (L) return L;
      }
    }
    return null;
  }
  function u(y) {
    const v = Pt(y, "search");
    if (v) return v;
    if (y.id) {
      const S = document.querySelector("[" + n + '="' + y.id + '"]');
      if (S) {
        const L = Pt(S, "search");
        if (L) return L;
      }
    }
    return null;
  }
  function p(y) {
    return y.matches("input, textarea") ? y : y.querySelector("input, textarea");
  }
  function b(y, v) {
    const S = y.childNodes;
    for (let L = 0; L < S.length; L++) {
      const I = S[L];
      if (I.nodeType === 3) {
        v.push(I.nodeValue);
        continue;
      }
      I.nodeType === 1 && (I.hasAttribute(i) || b(I, v));
    }
  }
  function m(y) {
    if (y._ashlarSearchText !== void 0) return y._ashlarSearchText;
    const v = [];
    b(y, v);
    const S = Ri(v);
    return y._ashlarSearchText = S, S;
  }
  function h(y, v) {
    if (!y.id) return;
    const S = document.querySelectorAll("[" + n + '="' + y.id + '"]');
    for (const L of S) {
      const I = p(L);
      I && I.value !== v && (I.value = v);
    }
  }
  function _(y) {
    this.dom = y, this.term = y.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const v = this;
    return this.nsKey = g(y), this.hashEnabled = !!this.nsKey, this.queryParam = u(y), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ht(function() {
      !v._destroyed && !v._delegated && v._applyDomFilter();
    }), this._onHashChange = function() {
      if (v._destroyed || !v.hashEnabled) return;
      const S = ct(v.nsKey), L = v.dom.getAttribute(t) || "";
      S !== null && S !== L ? v.dom.setAttribute(t, S) : S === null && L !== "" && v.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (v._destroyed || !v.queryEnabled) return;
      const S = Tt(v.queryParam) || "", L = v.dom.getAttribute(t) || "";
      S !== L && v.dom.setAttribute(t, S);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), pt(function() {
      if (!v._destroyed) {
        if (v.hashEnabled) {
          const S = ct(v.nsKey);
          if (S !== null && S !== v.term) {
            v.term = S, v.dom.setAttribute(t, S), h(v.dom, S), v._apply();
            return;
          }
        } else if (v.queryEnabled) {
          const S = Tt(v.queryParam);
          if (S !== null && S !== v.term) {
            v.term = S, v.dom.setAttribute(t, S), h(v.dom, S), v._apply();
            return;
          }
        }
        oe(v.term) && (h(v.dom, v.term), v._apply());
      }
    }), this;
  }
  _.prototype._apply = function() {
    const y = this.dom, v = oe(this.term), S = kn(v);
    this.hashEnabled ? gt(this.nsKey, this.term ? this.term : null) : this.queryEnabled && fe(this.queryParam, this.term ? this.term : null);
    const L = Ii(y.getAttribute(d)), I = Y(y, "ashlar-search:change", {
      term: v,
      tokens: S,
      targetId: y.id,
      fields: L
    });
    this._delegated = I.defaultPrevented, !I.defaultPrevented && this._applyDomFilter(S);
  }, _.prototype._applyDomFilter = function(y) {
    const v = this.dom, S = y !== void 0 ? y : kn(oe(this.term)), L = v.getAttribute(o), I = L ? v.querySelectorAll(L) : v.children;
    for (let M = 0; M < I.length; M++) {
      const N = I[M];
      if (N.hasAttribute(i)) {
        N.hasAttribute(l) && N.removeAttribute(l);
        continue;
      }
      const k = S.length > 0 && !pa(m(N), S), E = N.hasAttribute(l);
      k && !E ? N.setAttribute(l, "true") : !k && E && N.removeAttribute(l);
    }
  }, _.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function A(y) {
    if (this.dom = y, tt(this, y, f), this.input = p(y), this._attachHandler(), this.input && this.input.value.trim()) {
      const v = this;
      pt(function() {
        const S = document.getElementById(v.targetId);
        S && ((S.getAttribute(t) || "").trim() || v._write(v.input.value));
      });
    }
    return this;
  }
  A.prototype._write = function(y) {
    const v = document.getElementById(this.targetId);
    v && v.getAttribute(t) !== y && v.setAttribute(t, y);
  }, A.prototype._attachHandler = function() {
    if (!this.input) return;
    const y = this;
    this._onInput = function() {
      y._write(y.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, A.prototype.destroy = function() {
    this.dom[a] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[a]);
  };
  function T(y) {
    const v = y.getAttribute("data-ashlar-search-clear-for");
    if (v) {
      const N = document.getElementById(v), k = document.querySelector("[" + n + '="' + v + '"]'), E = k ? p(k) : null;
      return { target: N, input: E };
    }
    const S = y.closest("[" + t + "]");
    if (S) {
      const N = S.id ? document.querySelector("[" + n + '="' + S.id + '"]') : null, k = N ? p(N) : null;
      return { target: S, input: k };
    }
    const L = y.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (L) {
      const N = L.getAttribute("data-ashlar-table-source") || L.getAttribute("data-ashlar-list-source"), k = N ? document.getElementById(N) : null;
      if (k && k.hasAttribute(t)) {
        const E = document.querySelector("[" + n + '="' + N + '"]'), w = E ? p(E) : null;
        return { target: k, input: w };
      }
    }
    const I = y.closest("[" + n + "]");
    if (I) {
      const N = I.getAttribute(n), k = N ? document.getElementById(N) : null, E = p(I);
      return { target: k, input: E };
    }
    const M = y.parentElement;
    if (M) {
      const N = M.querySelector("[" + n + "]");
      if (N) {
        const k = N.getAttribute(n), E = k ? document.getElementById(k) : null, w = p(N);
        return { target: E, input: w };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(y) {
    const v = y.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!v) return;
    const S = T(v);
    !S.target && !S.input || (y.preventDefault(), S.input && (S.input.value = "", S.input.focus()), S.target && S.target.setAttribute(t, ""));
  });
  function x(y, v) {
    const S = y[e];
    if (!S || S._destroyed) return;
    if (v === s) {
      S._onHashChange && window.removeEventListener("hashchange", S._onHashChange), S.nsKey = g(y), S.hashEnabled = !!S.nsKey, S.hashEnabled && window.addEventListener("hashchange", S._onHashChange);
      return;
    }
    if (v === r) {
      S._onPopState && window.removeEventListener("popstate", S._onPopState), S.queryParam = u(y), S.queryEnabled = !!S.queryParam, S.queryEnabled && window.addEventListener("popstate", S._onPopState);
      return;
    }
    const L = y.getAttribute(t) || "";
    L !== S.term && (S.term = L, h(y, L), S._apply());
  }
  V(t, e, _, "ashlar-search", {
    attributes: c,
    onSubtreeChange: function(y, v) {
      const S = v.target;
      S && S._ashlarSearchText !== void 0 && delete S._ashlarSearchText, S && S.parentElement && S.parentElement._ashlarSearchText !== void 0 && delete S.parentElement._ashlarSearchText;
      const L = y[e];
      if (L && !L._destroyed && !L._delegated && oe(L.term) && (v.addedNodes.length > 0 || v.removedNodes.length > 0)) {
        for (let I = 0; I < v.addedNodes.length; I++) {
          const M = v.addedNodes[I];
          M._ashlarSearchText !== void 0 && delete M._ashlarSearchText;
        }
        L._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(y) {
        return !!g(y) || !!u(y);
      }
    }
  }), V(n, a, A, "ashlar-search-control");
})();
function qt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function vs(t) {
  const e = qt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function As(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function Es(t, e, n, a) {
  const o = qt(t);
  if (o === "none") return () => 0;
  const d = o === "desc" ? -1 : 1, i = typeof a == "function" ? a : (l) => l;
  return function(l, s) {
    const r = i(l), c = i(s);
    return Qe(r, c, e, n) * d;
  };
}
function ln(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Ss(t, e) {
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
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", o = "data-ashlar-sort-dir", d = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function l(p, b) {
    return p.getAttribute(b) || null;
  }
  const s = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: Z, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: l, effect: u, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: l, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: u, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: u, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: u, description: "URL query parameter name for sort state persistence" }
  }, r = et(s), c = /* @__PURE__ */ new WeakMap();
  function f(p, b, m) {
    if (b) {
      const h = p.querySelector('[data-ashlar-field="' + b + '"]');
      return h ? Ct(h) : "";
    }
    return m != null && p.cells && p.cells[m] ? Ct(p.cells[m]) : Ct(p);
  }
  function g(p) {
    this.dom = p, tt(this, p, r);
    const b = p.closest("th");
    this.column = !this.field && b ? b.cellIndex : null, this._state = qt(p.getAttribute(a)), p.hasAttribute(a) || p.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = Lt(p, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = Pt(p, "sort"), this.queryEnabled = !!this.queryParam;
    const m = this;
    this._onClick = function(_) {
      const A = _.target.closest("[" + o + "]");
      if (!A) return;
      const T = qt(A.getAttribute(o));
      m._apply(T);
    }, p.addEventListener("click", this._onClick), this._onSortChange = function(_) {
      if (m._destroyed || !_.detail) return;
      const A = m._resolveTarget();
      if (!(A && (_.target === A || A.contains(_.target)) || _.detail.targetId && _.detail.targetId === m.targetId)) return;
      if (As(
        { field: m.field, column: m.column },
        { field: _.detail.field, column: _.detail.column }
      )) {
        const y = qt(_.detail.direction);
        y && p.getAttribute(a) !== y && (m._state = y, p.setAttribute(a, y), m._updateAriaSort(y));
        return;
      }
      p.getAttribute(a) !== "none" && (m._state = "none", p.setAttribute(a, "none"), m._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (m._destroyed || !m.hashEnabled) return;
      const _ = ct(m.nsKey), A = wn(_);
      if (A)
        m.field !== null && A.fieldOrColumn === m.field || m.column !== null && String(m.column) === A.fieldOrColumn ? m._state !== A.direction && m._apply(A.direction, !0) : m._state !== "none" && (m._state = "none", p.setAttribute(a, "none"), m._updateAriaSort("none"));
      else if (m._state !== "none") {
        m._state = "none", p.setAttribute(a, "none"), m._updateAriaSort("none");
        const T = m._resolveTarget();
        T && (Y(T, "ashlar-sort:change", {
          field: m.field,
          column: m.column,
          direction: "none",
          targetId: m.targetId
        }).defaultPrevented || m._defaultSort(T, "none"));
      }
    }, this._onPopState = function() {
      if (m._destroyed || !m.queryEnabled) return;
      const _ = Tt(m.queryParam), A = An(), T = En(_, A);
      if (T)
        m.field !== null && T.fieldOrColumn === m.field || m.column !== null && String(m.column) === T.fieldOrColumn ? m._state !== T.direction && m._apply(T.direction, !0) : m._state !== "none" && (m._state = "none", p.setAttribute(a, "none"), m._updateAriaSort("none"));
      else if (m._state !== "none") {
        m._state = "none", p.setAttribute(a, "none"), m._updateAriaSort("none");
        const x = m._resolveTarget();
        x && (Y(x, "ashlar-sort:change", {
          field: m.field,
          column: m.column,
          direction: "none",
          targetId: m.targetId
        }).defaultPrevented || m._defaultSort(x, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let h = !1;
    if (this.hashEnabled) {
      const _ = ct(this.nsKey), A = wn(_);
      A && ((m.field !== null && A.fieldOrColumn === m.field || m.column !== null && String(m.column) === A.fieldOrColumn) && pt(function() {
        m._destroyed || m._apply(A.direction, !0);
      }), h = !0);
    } else if (this.queryEnabled) {
      const _ = Tt(this.queryParam), A = An(), T = En(_, A);
      T && ((m.field !== null && T.fieldOrColumn === m.field || m.column !== null && String(m.column) === T.fieldOrColumn) && pt(function() {
        m._destroyed || m._apply(T.direction, !0);
      }), h = !0);
    }
    if (!h) {
      const _ = qt(p.getAttribute(a));
      _ && _ !== "none" && pt(function() {
        m._destroyed || m._apply(_, !0);
      });
    }
    return this;
  }
  g.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, g.prototype._updateAriaSort = function(p) {
    const b = this.dom.closest("th");
    b && b.setAttribute("aria-sort", vs(p));
  }, g.prototype._apply = function(p, b) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const T = this.dom.closest("th");
      T && T.cellIndex !== void 0 && (this.column = T.cellIndex);
    }
    const m = qt(p);
    this._state = m, this.dom.getAttribute(a) !== m && this.dom.setAttribute(a, m), this._updateAriaSort(m);
    const h = this._resolveTarget();
    if (!h) return;
    const _ = {
      field: this.field,
      column: this.column,
      direction: m,
      targetId: this.targetId
    };
    if (!b) {
      if (this.hashEnabled) {
        const T = la(this.field !== null ? this.field : this.column, m);
        gt(this.nsKey, T);
      } else if (this.queryEnabled) {
        const T = da(this.field !== null ? this.field : this.column, m);
        fe(this.queryParam, T);
      }
    }
    Y(h, "ashlar-sort:change", _).defaultPrevented || this._defaultSort(h, m);
  }, g.prototype._defaultSort = function(p, b) {
    const m = Ss(p, this.itemsSelector);
    if (!m.length) return;
    const h = m[0].parentNode, _ = m.filter(function(T) {
      return !ln(T);
    });
    if (!_.length) return;
    c.has(p) || c.set(p, _.slice());
    let A;
    if (b === "none") {
      const T = c.get(p) || _;
      c.delete(p), A = T.filter(function(x) {
        return x.parentNode === h && !ln(x);
      });
    } else {
      const T = this.field, x = this.column, y = _.map(function(I) {
        return { el: I, val: f(I, T, x) };
      }), v = $e(y.map(function(I) {
        return I.val;
      })), S = typeof Intl < "u" ? new Intl.Collator(nt(this.dom), { sensitivity: "base", numeric: !0 }) : null, L = Es(b, v, S, function(I) {
        return I.val;
      });
      y.sort(L), A = y.map(function(I) {
        return I.el;
      });
    }
    Kn(function() {
      const T = document.createDocumentFragment();
      let x = 0;
      for (let y = 0; y < m.length; y++) {
        const v = m[y];
        ln(v) ? T.appendChild(v) : x < A.length && T.appendChild(A[x++]);
      }
      h.appendChild(T);
    });
  }, g.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function u(p, b) {
    const m = p[e];
    if (!(!m || m._destroyed))
      if (b === n) {
        const h = p.closest("th");
        m.column = !m.field && h ? h.cellIndex : null;
      } else if (b === a) {
        const h = qt(p.getAttribute(a));
        h !== m._state && m._apply(h);
      } else b === d ? (m.hashEnabled && m._onHashChange && window.removeEventListener("hashchange", m._onHashChange), m.nsKey = Lt(p, "sort"), m.hashEnabled = !!m.nsKey, m.hashEnabled && window.addEventListener("hashchange", m._onHashChange)) : b === i && (m.queryEnabled && m._onPopState && window.removeEventListener("popstate", m._onPopState), m.queryParam = Pt(p, "sort"), m.queryEnabled = !!m.queryParam, m.queryEnabled && window.addEventListener("popstate", m._onPopState));
  }
  V(t, e, g, "ashlar-sort", {
    attributes: s,
    persist: {
      attr: a,
      hashActive: function(p) {
        return !!Lt(p, "sort") || !!Pt(p, "sort");
      }
    }
  });
})();
function Ts(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let o = 0;
  if (Array.isArray(t))
    for (let l = 0; l < t.length; l++)
      a.has(t[l]) && o++;
  else
    o = a.size;
  const d = n > 0 && o === n, i = o > 0 && o < n;
  return { totalCount: n, selectedCount: o, isAllSelected: d, isIndeterminate: i };
}
function Sr(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function cn(t, e, n) {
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
function Xn(t) {
  return t.map(function(e) {
    return e > 0 ? "1" : "0";
  }).join("");
}
function ks(t, e) {
  const n = t.filter(function(d) {
    return d > 0;
  });
  if (!n.length) return null;
  const a = n.reduce(function(d, i) {
    return d + i;
  }, 0), o = e > 0 && a <= e + 1;
  return {
    columns: Xn(t),
    cols: n.map(function(d) {
      return o ? (d / a * 100).toFixed(3) + "%" : d + "px";
    })
  };
}
function Cs(t, e, n) {
  const a = Xn(n);
  return a.indexOf("1") === -1 ? !1 : e !== t.width || a !== t.columns;
}
function Ls(t, e) {
  if (!t) return null;
  const n = t.split(",").map(function(o) {
    return o.trim();
  });
  if (n.length !== e) return null;
  const a = n.map(function(o) {
    return /^\d+(\.\d+)?$/.test(o) ? parseFloat(o) : NaN;
  });
  return a.every(function(o) {
    return o > 0;
  }) ? a : null;
}
function xs(t) {
  return t.map(Math.round).join(",");
}
function Is(t, e, n, a) {
  const o = t + e, d = Math.max(n.min, o - a.max), i = Math.min(n.max, o - a.min);
  return d > i ? { min: t, max: t } : { min: d, max: i };
}
function dn(t, e, n, a) {
  const o = [];
  if (e.forEach(function(i, l) {
    i > 0 && o.push(Math.min(a[l].max, Math.max(a[l].min, t[l])));
  }), !o.length) return null;
  const d = o.reduce(function(i, l) {
    return i + l;
  }, 0);
  return {
    columns: Xn(e),
    cols: o.map(function(i) {
      return n === "adjacent" ? (i / d * 100).toFixed(3) + "%" : i + "px";
    }),
    tableWidth: n === "adjacent" ? "" : d + "px"
  };
}
const Tr = {};
(function() {
  const t = "data-ashlar-table", e = "ashlarTable", l = "data-ashlar-table-widths";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function s(E) {
    var w;
    (w = E[e]) == null || w._syncSource();
  }
  function r(E) {
    const w = E[e];
    w && (w._selectable ? w._enableSelection() : w._disableSelection());
  }
  function c(E) {
    const w = E[e];
    if (!w || !w.isDataDriven || E.getAttribute("data-ashlar-table-source") !== w._boundSource) return;
    const C = E.hasAttribute("data-ashlar-table-window");
    C && !w._windowed ? (clearTimeout(w._initialRequestTimer), w._queryGen++, w._data = [], w._filteredData = [], w._hasInitialSeed = !1, w._enterWindowedMode(), w._kickWindowInitial()) : !C && w._windowed ? (clearTimeout(w._initialRequestTimer), w._exitWindowedMode()) : C && w._cache.configure({ windowSize: w._windowSize });
  }
  function f(E) {
    const w = E[e];
    !w || !w._windowed || w._cache.configure({ pageSize: w._windowPage });
  }
  function g(E) {
    const w = E[e];
    !w || !w._windowed || w._cache.configure({ threshold: w._windowThreshold });
  }
  function u(E) {
    const w = E[e];
    !w || !w._windowed || !(w._declaredTotal >= 0) || w._cache.setGrandTotal(w._declaredTotal);
  }
  function p(E) {
    var w;
    (w = E[e]) == null || w._syncResize();
  }
  function b(E) {
    var w;
    (w = E[e]) == null || w._syncColumnWidths();
  }
  const m = {
    "data-ashlar-table": { prop: "name", type: "string", read: Z, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: Z, fallback: "", effect: s, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: Dt, effect: r, description: "Enables row selection check controls" },
    "data-ashlar-table-sticky": { type: "boolean", fallback: !0, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
    "data-ashlar-table-row": { type: "marker", description: "Table row template element" },
    "data-ashlar-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ashlar-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ashlar-table-row-select": { type: "trigger", description: "Row selection checkbox trigger" },
    "data-ashlar-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ashlar-table-col-select": { type: "trigger", description: "Header select-all checkbox trigger" },
    "data-ashlar-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ashlar-table-select-all-label": { type: "string", description: "Accessibility label for select-all header trigger" },
    "data-ashlar-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: c, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ashlar-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: f, description: "Rows requested per page in windowed mode" },
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: g, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: u, description: "Declared unfiltered grand total for a windowed table" },
    "data-ashlar-table-resize": { prop: "_resizeMode", type: "enum", values: ["independent", "adjacent"], fallback: "", effect: p, description: "Opt-in column resize: independent (the table width follows) or adjacent (the next column gives or takes the difference)" },
    "data-ashlar-table-widths": { prop: "_widths", type: "string", fallback: "", effect: b, description: "Column widths in pixels, comma-separated, one per column-header cell; written when a drag ends, persistable" },
    "data-ashlar-table-col-min": { type: "float", description: "Minimum width in pixels of a resizable column (on its <th>)" },
    "data-ashlar-table-col-max": { type: "float", description: "Maximum width in pixels of a resizable column (on its <th>)" },
    "data-ashlar-table-col-resize": { type: "marker", description: "Resize handle written into a resizable <th> by the table" }
  }, h = et(m), _ = /* @__PURE__ */ Object.create(null);
  function A(E) {
    if (typeof Intl > "u") return null;
    const w = nt(E) || "";
    return _[w] ?? (_[w] = new Intl.Collator(w || void 0, { sensitivity: "base" }));
  }
  function T(E, w) {
    if (!E) return;
    if (w == null || isNaN(w)) {
      E.removeAttribute("data-ashlar-value"), "value" in E && E.tagName === "DATA" && (E.value = ""), E.ashlarNumber ? E.ashlarNumber.value = NaN : E.textContent = "";
      return;
    }
    const C = String(w);
    E.setAttribute("data-ashlar-value", C), "value" in E && E.tagName === "DATA" && (E.value = C), E.ashlarNumber ? E.ashlarNumber.value = w : E.textContent = C;
  }
  function x(E, w, C) {
    if (C === null) {
      if (!E.hasAttribute(w)) return;
      E.removeAttribute(w);
    } else {
      if (E.getAttribute(w) === C) return;
      E.setAttribute(w, C);
    }
    w === "value" && "value" in E && (E.value = C === null ? "" : C);
  }
  function y(E) {
    return E.id == null ? null : String(E.id);
  }
  function v(E) {
    const w = [];
    for (let C = E.firstElementChild; C; C = C.nextElementSibling)
      C._ashlarBindings && C._ashlarRecord && w.push(C);
    return w;
  }
  function S(E) {
    const w = Jt();
    for (let C = 0; C < E.length; C++) {
      const R = E[C];
      R.style.display !== "none" && w.add(y(R._ashlarRecord), R);
    }
    return w;
  }
  function L(E) {
    const w = Jt(), C = /* @__PURE__ */ new Map();
    for (let R = E.firstElementChild; R; R = R.nextElementSibling)
      R._ashlarHtml !== void 0 && (R._ashlarHtmlKey !== null ? w.add(R._ashlarHtmlKey, R) : R._ashlarRecord && C.set(R._ashlarRecord, R));
    return { keyed: w, unkeyed: C };
  }
  function I(E) {
    const w = document.createElement("tbody");
    return w.innerHTML = E.html, w.firstElementChild;
  }
  function M(E) {
    return E.offsetWidth;
  }
  function N(E) {
    const w = document.createElement("tr");
    w.className = "ashlar-table__spacer", w.setAttribute("aria-hidden", "true");
    const C = document.createElement("td");
    return C.setAttribute("colspan", E), C.style.padding = "0", C.style.border = "none", w.appendChild(C), w;
  }
  function k(E) {
    this.dom = E, this._authoredVisibility = /* @__PURE__ */ new Map(), tt(this, E, h), this.table = E.querySelector("table"), this.tbody = E.querySelector("[data-ashlar-table-body]") || E.querySelector("tbody"), this.thead = E.querySelector("thead");
    const w = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = w ? Array.from(w.querySelectorAll("th")) : [], this._totalSpan = E.querySelector("[data-ashlar-table-total]"), this._filteredSpan = E.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== E ? this._filteredSpan.parentElement : null), this._selectedSpan = E.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== E ? this._selectedSpan.parentElement : null), this._loadingIndicator = E.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && ft(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = E.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._lockedFor = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null, this._resizeHandles = [], this._drag = null;
    const C = this;
    return this._onSetSearch = function(R) {
      const D = (R.detail && R.detail.query != null ? R.detail.query : R.detail && R.detail.term != null ? R.detail.term : "").trim();
      if (C.isDataDriven)
        C.currentSearch = D, q(E, "ashlar-table:search", {
          table: C.name,
          query: C.currentSearch
        }), C._requestData();
      else {
        const F = D.toLowerCase();
        if (F === C._searchTerm) return;
        C._searchTerm = F, C._applyFilterAndSort(), C._vStart = -1, C._vEnd = -1, C._render(), C._updateFooter(), q(E, "ashlar-table:filter", {
          term: C._searchTerm,
          matched: C._filteredData.length,
          total: C._data.length
        });
      }
    }, E.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(R) {
      R.target !== E && R.target !== C.table || (R.preventDefault(), C._onSetSearch(R));
    }, E.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      C.isDataDriven ? (C.currentFilters = {}, C.currentSearch = "", q(E, "ashlar-table:clear-filters", { table: C.name }), C._requestData()) : (C._searchTerm = "", C._columnFilters = {}, C._applyFilterAndSort(), C._vStart = -1, C._vEnd = -1, C._render(), C._updateFooter(), q(E, "ashlar-table:filter", {
        term: "",
        matched: C._filteredData.length,
        total: C._data.length
      }));
    }, E.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      C._selectableActive && (C.selectedIds = cn(C.selectedIds, Array.from(C.selectedIds), !1), C.selectedCount = 0, C._restoreSelection(), C._updateFooter(), q(E, "ashlar-table:select", { table: C.name, selectedIds: C.selectedIds, count: 0 }));
    }, E.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this._resizeMode && this._syncResize(), this;
  }
  k.prototype._bindSourceMode = function(E) {
    const w = this, C = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, C.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(R) {
      const D = R.detail || {};
      if (C.getAttribute("data-ashlar-table-source") !== w._boundSource || Xt(w, D)) return;
      const F = D.data || [], P = D.total != null ? D.total : F.length;
      if (w._hasInitialSeed && !w.isLoaded && F.length === 0 && P === 0)
        return;
      const U = typeof D.search == "string" ? D.search : w.currentSearch;
      if (w._windowed) {
        w._cache.ingest(D) && (w._resultSearch = U, C.classList.remove("ashlar-table--loading"), C.setAttribute("aria-busy", "false"), w._loadingIndicator && ft(w._authoredVisibility, w._loadingIndicator, !0));
        return;
      }
      w._resultSearch = U, w._data = F, w._lastTotal = P, w._lastFiltered = D.filtered != null ? D.filtered : w._data.length, w.totalCount = w._lastTotal, w.visibleCount = w._lastFiltered, w.isLoaded = !0, w._initialLoaded = !0, w._hasInitialSeed = !1, C.classList.remove("ashlar-table--loading"), C.setAttribute("aria-busy", "false"), w._loadingIndicator && ft(w._authoredVisibility, w._loadingIndicator, !0), w._vStart = -1, w._vEnd = -1, w._applyFilterAndSort(), w._render(), w._updateFooter(), q(C, "ashlar-table:rendered", {
        table: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      });
    }, C.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(R) {
      if (C.getAttribute("data-ashlar-table-source") !== w._boundSource || Xt(w, R.detail)) return;
      const D = !!(R.detail && R.detail.loading);
      D && w._windowed && w._initialLoaded || (C.classList.toggle("ashlar-table--loading", D), C.setAttribute("aria-busy", D ? "true" : "false"), D && !w._initialLoaded && (w.isLoaded = !1, w._showLoadingState()), w._loadingIndicator && ft(w._authoredVisibility, w._loadingIndicator, !(D && w._initialLoaded)));
    }, C.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      w._windowed && w._cache.revalidate();
    }, C.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(R) {
      C.getAttribute("data-ashlar-table-source") !== w._boundSource || Xt(w, R.detail) || w._windowed && w._cache.release(R.detail && R.detail.offset);
    }, C.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      w._windowed && w._requestData();
    }, C.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(R) {
      !R.detail || R.detail.field == null || (R.preventDefault(), w.currentSort = R.detail.direction === "none" ? null : { field: R.detail.field, direction: R.detail.direction }, w._requestData());
    }, C.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(R) {
      if (R.target.closest("[data-ashlar-table-row-select]") || R.target.closest("[data-ashlar-table-row-action]") || R.target.closest("a") || R.target.closest("button") || R.ctrlKey || R.metaKey || R.button === 1) return;
      const D = R.target.closest("[data-ashlar-table-row]");
      if (!D) return;
      const F = D.getAttribute("data-ashlar-table-row-id"), P = D._ashlarRecord || {};
      q(C, "ashlar-table:row-click", {
        table: w.name,
        id: F,
        record: P
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(R) {
      const D = R.target.closest("[data-ashlar-table-row-action]");
      if (!D) return;
      const F = D.closest("[data-ashlar-table-row]");
      if (!F) return;
      const P = D.getAttribute("data-ashlar-table-row-action"), U = F.getAttribute("data-ashlar-table-row-id"), z = F._ashlarRecord || {};
      q(C, "ashlar-table:row-action", {
        table: w.name,
        id: U,
        action: P,
        record: z
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), E && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), C.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!w.dom[e] || !document.contains(w.dom) || C.getAttribute("data-ashlar-table-source") !== w._boundSource)) {
        if (w._windowed) {
          w._kickWindowInitial();
          return;
        }
        q(C, "ashlar-table:request-data", {
          queryGen: w._queryGen,
          table: w.name,
          sort: w.currentSort,
          filters: w.currentFilters,
          search: w.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      w.tbody.rows.length > 0 && (w._emptyTbodyObserver.disconnect(), w._emptyTbodyObserver = null, w._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(R) {
      if (!R.detail || R.detail.column == null && R.detail.field == null) return;
      R.preventDefault();
      const D = R.detail.direction === "none" ? null : R.detail.direction;
      let F = R.detail.column;
      if (F == null && R.detail.field != null) {
        for (let P = 0; P < w.ths.length; P++)
          if (w.ths[P].getAttribute("data-ashlar-table-col") === R.detail.field) {
            F = P;
            break;
          }
      }
      w._sortCol = D === null || F == null ? -1 : F, w._sortDir = D, w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), q(C, "ashlar-table:sorted", {
        column: F,
        direction: R.detail.direction,
        matched: w._filteredData.length,
        total: w._data.length
      });
    }, C.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(R) {
      if (R.target !== C && R.target !== w.table || (R.preventDefault(), !R.detail)) return;
      const D = R.detail.key, F = R.detail.values || [];
      if (D) {
        if (Xe(D)) {
          w._rangeFilterWarned || (w._rangeFilterWarned = !0, j('[ashlar-table] Range filter "' + D + '" ignored: range filters need a data-store source (data-ashlar-table-source).', C));
          return;
        }
        if (F.length === 0)
          delete w._columnFilters[D];
        else {
          const P = [];
          for (let U = 0; U < F.length; U++)
            P.push(F[U].toLowerCase());
          w._columnFilters[D] = P;
        }
        w._applyFilterAndSort(), w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(C, "ashlar-table:filter", {
          term: w._searchTerm,
          matched: w._filteredData.length,
          total: w._data.length
        });
      }
    }, C.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, k.prototype._syncSource = function() {
    const E = this.dom.getAttribute("data-ashlar-table-source");
    E !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(w) {
      return w.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = E, this.isDataDriven = E !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), ft(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && Et(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, k.prototype._parseRows = function() {
    const E = this.tbody.rows, w = this.ths;
    this._data = [], E.length > 0 && (this._rowHeight = E[0].offsetHeight || 40), this._lockColumnWidths();
    for (let C = 0; C < E.length; C++) {
      const R = E[C], D = [], F = [], P = [];
      for (let $ = 0; $ < R.cells.length; $++) {
        const G = R.cells[$], X = G.textContent.trim();
        D[$] = Ct(G), F[$] = X.toLowerCase(), G.querySelector("[data-ashlar-table-row-action]") || P.push(X.toLowerCase());
      }
      let U = null;
      if (this.isDataDriven) {
        U = {};
        const $ = R.getAttribute("data-ashlar-table-row-id");
        $ != null && (U.id = $);
        for (let G = 0; G < w.length; G++) {
          const X = w[G].getAttribute("data-ashlar-table-col");
          if (X) {
            const rt = G;
            if (rt < R.cells.length) {
              const at = R.cells[rt];
              U[X] = Ct(at);
            }
          }
        }
      }
      const z = {};
      for (let $ = 0; $ < R.attributes.length; $++) {
        const G = R.attributes[$];
        if (G.name.startsWith("data-") && !G.name.startsWith("data-ashlar-")) {
          const X = G.name.slice(5);
          X && (z[X] = G.value.toLowerCase());
        }
      }
      const K = {
        values: D,
        rawTexts: F,
        attrs: z,
        searchText: P.join(" "),
        id: this.isDataDriven && U ? U.id : void 0,
        ...U,
        el: R,
        html: R.outerHTML
      };
      R._ashlarRecord = K, this._data.push(K);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, k.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const E = this._data || [], w = this._searchTerm, C = w ? w.split(/\s+/).filter(Boolean) : [], R = this._columnFilters || {}, D = Object.keys(R), F = D.length > 0, P = {};
    if (F)
      for (let U = 0; U < D.length; U++) {
        const z = D[U];
        let K = -1;
        for (let $ = 0; $ < this.ths.length; $++) {
          const G = this.ths[$];
          if ((G.getAttribute("data-ashlar-table-filter-col") || G.getAttribute("data-ashlar-filter-col") || G.getAttribute("data-ashlar-filter-key") || G.getAttribute("data-ashlar-table-col")) === z) {
            K = $;
            break;
          }
        }
        P[z] = K;
      }
    if (C.length === 0 && !F ? this._filteredData = E.slice() : this._filteredData = E.filter(function(U) {
      if (C.length > 0) {
        for (let z = 0; z < C.length; z++)
          if (!U.searchText || U.searchText.indexOf(C[z]) === -1) return !1;
      }
      if (F)
        for (let z = 0; z < D.length; z++) {
          const K = D[z], $ = R[K];
          if (!$ || $.length === 0) continue;
          const G = P[K];
          let X = !1;
          if (G !== -1) {
            const rt = U.rawTexts && U.rawTexts[G] != null ? U.rawTexts[G] : "", at = U.values && U.values[G] != null ? String(U.values[G]).toLowerCase() : "";
            ($.indexOf(rt) !== -1 || $.indexOf(at) !== -1) && (X = !0);
          }
          if (!X && U.attrs && U.attrs[K] !== void 0 && $.indexOf(U.attrs[K]) !== -1 && (X = !0), !X) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const U = this._sortCol, z = this._sortDir === "desc" ? -1 : 1, K = A(this.dom), $ = this._filteredData.map(function(X) {
        return X.values ? X.values[U] : void 0;
      }), G = $e($);
      this._filteredData.sort(function(X, rt) {
        const at = X.values ? X.values[U] : void 0, ut = rt.values ? rt.values[U] : void 0;
        return Qe(at, ut, G, K) * z;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, k.prototype._lockColumnWidths = function() {
    if (!this.table || !this.thead || this._colgroup) return;
    const E = this.table.querySelector(":scope > colgroup");
    if (E) {
      this._colgroup = E, this._writeAuthoredCols();
      return;
    }
    if (!this._resizeMode && getComputedStyle(this.table).tableLayout === "fixed") return;
    const w = this._storedWidths(), C = this.ths.map(M), R = w ? dn(w, C, this._resizeMode, this._columnLimits()) : ks(C, this.dom.clientWidth);
    if (!R) return;
    const D = document.createElement("colgroup");
    R.cols.forEach(function(F) {
      const P = document.createElement("col");
      P.style.width = F, D.appendChild(P);
    }), this.table.insertBefore(D, this.table.firstChild), this.table.style.tableLayout = "fixed", R.tableWidth && (this.table.style.width = R.tableWidth), this._colgroup = D, this._lockedFor = { width: this.dom.clientWidth, columns: R.columns };
  }, k.prototype._unlockColumnWidths = function() {
    this._lockedFor && (this._colgroup.remove(), this._colgroup = null, this._lockedFor = null, this.table.style.tableLayout = "", this._resizeMode && (this.table.style.width = ""));
  }, k.prototype._relockColumnWidths = function() {
    return !this._lockedFor || !Cs(this._lockedFor, this.dom.clientWidth, this.ths.map(M)) ? !1 : (this._unlockColumnWidths(), this._lockColumnWidths(), !0);
  }, k.prototype._columnLimits = function() {
    return this.ths.map(function(E) {
      const w = parseFloat(getComputedStyle(E).minWidth) || 0, C = Me(E, "data-ashlar-table-col-min", Math.max(40, w));
      return { min: C, max: Math.max(C, Me(E, "data-ashlar-table-col-max", 1 / 0)) };
    });
  }, k.prototype._storedWidths = function() {
    return this._resizeMode ? Ls(this._widths, this.ths.length) : null;
  }, k.prototype._authoredColsMatch = function() {
    return this._colgroup.children.length === this.ths.length ? !0 : (j("[ashlar-table] Column resize needs one <col> per column-header cell in the authored <colgroup>.", this._colgroup), !1);
  }, k.prototype._writeAuthoredCols = function() {
    const E = this._storedWidths();
    if (!E || !this._authoredColsMatch()) return;
    const w = dn(E, this.ths.map(function() {
      return 1;
    }), this._resizeMode, this._columnLimits()), C = this._colgroup.children;
    w.cols.forEach(function(R, D) {
      C[D].style.width = R;
    }), this.table.style.tableLayout = "fixed", this.table.style.width = w.tableWidth;
  }, k.prototype._syncColumnWidths = function() {
    this._resizeMode && (this._unlockColumnWidths(), this._colgroup ? this._writeAuthoredCols() : (this._storedWidths() || this._virtual || !this.isDataDriven && this._data.length) && this._lockColumnWidths());
  }, k.prototype._syncResize = function() {
    this._disposeResizeHandles();
    const E = this._resizeMode;
    if (!E) {
      this._unlockColumnWidths(), this.table.style.width = "", (this._virtual || !this.isDataDriven && this._data.length) && this._lockColumnWidths();
      return;
    }
    this._widths && !this._storedWidths() && j('[ashlar-table] Ignoring column widths "' + this._widths + '": expected ' + this.ths.length + " positive numbers, comma-separated.", this.dom), this._syncColumnWidths();
    const w = this, C = this._columnLimits();
    this.ths.forEach(function(R, D) {
      if (R.colSpan > 1 || C[D].min >= C[D].max || E === "adjacent" && D === w.ths.length - 1) return;
      const F = document.createElement("span");
      F.setAttribute("data-ashlar-table-col-resize", ""), F.setAttribute("role", "separator"), F.setAttribute("aria-orientation", "vertical"), R.appendChild(F), w._resizeHandles.push({
        el: F,
        resize: Ei(F, {
          onStart: function() {
            return w._startColumnDrag(D);
          },
          onResize: function(P) {
            w._moveColumnDrag(P);
          },
          onEnd: function(P) {
            w._endColumnDrag(P);
          }
        })
      });
    });
  }, k.prototype._disposeResizeHandles = function() {
    this._resizeHandles.forEach(function(E) {
      E.resize.destroy(), E.el.remove();
    }), this._resizeHandles = [], this._drag = null;
  }, k.prototype._startColumnDrag = function(E) {
    if (this._lockColumnWidths(), !this._colgroup || !this._lockedFor && !this._authoredColsMatch()) return !1;
    const w = this._columnLimits(), C = this.ths.map(M);
    let R = -1;
    if (this._resizeMode === "adjacent") {
      for (let F = E + 1; F < C.length && R === -1; F++) C[F] > 0 && (R = F);
      if (R === -1) return !1;
    }
    const D = R === -1 ? w[E] : Is(C[E], C[R], w[E], w[R]);
    return this._drag = { i: E, j: R, start: C, limits: w, live: null }, { size: C[E], min: D.min, max: D.max };
  }, k.prototype._moveColumnDrag = function(E) {
    const w = this._drag, C = w.start.slice();
    C[w.i] = E, w.j !== -1 && (C[w.j] = w.start[w.i] + w.start[w.j] - E), w.live = C, this._paintColumnWidths(C, w.start, w.limits);
  }, k.prototype._paintColumnWidths = function(E, w, C) {
    const R = this._lockedFor ? w : this.ths.map(function() {
      return 1;
    }), D = dn(E, R, this._resizeMode, C), F = this._colgroup.children;
    D.cols.forEach(function(P, U) {
      F[U].style.width !== P && (F[U].style.width = P);
    }), this.table.style.width = D.tableWidth;
  }, k.prototype._endColumnDrag = function(E) {
    const w = this._drag;
    if (this._drag = null, E.canceled) {
      this._paintColumnWidths(w.start, w.start, w.limits);
      return;
    }
    if (!w.live) return;
    const C = this._storedWidths(), R = w.live.map(function(F, P) {
      return w.start[P] > 0 ? F : C ? C[P] : w.limits[P].min;
    }), D = xs(R);
    D !== this._widths && this.dom.setAttribute(l, D);
  }, k.prototype._render = function() {
    if (this.tbody) {
      if (this._windowed) {
        this._renderWindowed();
        return;
      }
      if (this.isDataDriven) {
        const E = this._lastTotal, w = this.visibleCount;
        if (E === 0) {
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
        this._filteredData.length > Be ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const E = this._filteredData.length;
        E === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : E > Be ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, k.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const E = this, w = this.table && this.table.parentElement || this.tbody, C = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || C.length > 0 && !C[0].html && !C[0].el) {
      const R = this._rowsFor(C);
      Ue(w, function() {
        Et(E.tbody, R);
      }), this._selectable && this._updateSelectAll();
    } else {
      const R = [];
      for (let D = 0; D < C.length; D++) {
        const F = C[D].el || I(C[D]);
        F && (C[D].el = F, F._ashlarRecord = C[D], R.push(F));
      }
      Ue(w, function() {
        Et(E.tbody, R);
      }), this._selectable && this._restoreSelection();
    }
  }, k.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const E = this;
    if (!this._rowHeight)
      if (this._windowed)
        this._rowHeight = this._measureWindowedRow();
      else if (this.tbody && this.tbody.rows.length > 0)
        this._rowHeight = this.tbody.rows[0].offsetHeight || 40;
      else {
        let w = null;
        this.isDataDriven && this._data.length > 0 && (w = this._buildRow(this._data[0])), w && this.tbody && (this.tbody.appendChild(w), this._rowHeight = w.offsetHeight || 40, w.remove());
      }
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = sa({
      host: this.dom,
      body: this.tbody,
      from: this.table.parentElement,
      // onResize runs first in a frame whose width changed; a column hidden or shown by CSS needs no resize.
      onFrame: function() {
        E._relockColumnWidths() && (E._vResized = !0), E._windowed ? E._renderWindowed() : E._renderVirtual();
      },
      // A lock deferred while no header cell had a box happens here; onFrame measures a stale one again.
      onResize: function() {
        E._lockColumnWidths(), E._vResized = !0;
      }
    });
  }, k.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null, this.isDataDriven && !this._storedWidths() && this._unlockColumnWidths());
  }, k.prototype._compileRowBindings = function(E) {
    const w = [], C = Array.from(E.querySelectorAll("[data-ashlar-table-cell-attr]"));
    E.hasAttribute("data-ashlar-table-cell-attr") && C.push(E);
    for (let R = 0; R < C.length; R++) {
      const D = C[R].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let F = 0; F < D.length; F++) {
        const P = D[F].trim().split(":");
        if (P.length !== 2) continue;
        const U = P[1].trim();
        if (je(U)) {
          j('[ashlar-table] Refusing to bind unsafe attribute "' + U + '" in data-ashlar-table-cell-attr', C[R]);
          continue;
        }
        const z = C[R].getAttribute(U);
        w.push({ el: C[R], field: P[0].trim(), attr: U, base: z, last: z });
      }
    }
    return E._ashlarBindings = { tokens: jr(E), cellAttrs: w }, E._ashlarBindings;
  }, k.prototype._hasRowTemplate = function() {
    const E = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(E + ", template[data-ashlar-table-row]") || document.querySelector(E));
  }, k.prototype._cloneRow = function() {
    let E = lt(this.dom, this.name + "-row", "ashlar-table");
    if (!E) {
      const C = this.dom.querySelector("template[data-ashlar-table-row]");
      C && (E = document.importNode(C.content, !0));
    }
    const w = E ? E.querySelector("[data-ashlar-table-row]") || E.firstElementChild : null;
    return w && this._compileRowBindings(w), w;
  }, k.prototype._createTemplateRow = function() {
    const E = this._cloneRow();
    return !E && kt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), E;
  }, k.prototype._updateRow = function(E, w) {
    w && (E._ashlarBindings || this._compileRowBindings(E), this._bindRow(E, w));
  }, k.prototype._bindRow = function(E, w) {
    E._ashlarRecord = w;
    const C = E._ashlarBindings;
    if (C) {
      mn(C.tokens, w);
      for (let D = 0; D < C.cellAttrs.length; D++) {
        const F = C.cellAttrs[D], P = w[F.field], U = P == null ? F.base : String(P);
        if (Ve(F.attr) && U !== null && !zt(U, F.attr)) {
          F.last !== Tr && j('[ashlar-table] Refusing unsafe URL for "' + F.attr + '" in data-ashlar-table-cell-attr', F.el), F.last = Tr, F.el.hasAttribute(F.attr) && F.el.removeAttribute(F.attr);
          continue;
        }
        U !== F.last && (F.last = U, x(F.el, F.attr, U));
      }
      if (C.tokens.texts.length === 0 && C.tokens.attrs.length === 0) {
        C.columns ?? (C.columns = this.ths.flatMap(function(D, F) {
          const P = D.getAttribute("data-ashlar-table-col"), U = E.cells[F];
          return P && U ? [{ field: P, cell: U, initial: Array.from(U.childNodes, function(z) {
            return z.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const D of C.columns) {
          const F = w[D.field], P = F == null ? null : String(F);
          P !== D.last && (D.last = P, P !== null ? D.cell.textContent = P : D.cell.replaceChildren(...D.initial.map(function(U) {
            return U.cloneNode(!0);
          })));
        }
      }
    }
    const R = w.id == null ? null : String(w.id);
    if (x(E, "data-ashlar-table-row-id", R), this._selectable) {
      const D = R !== null && this.selectedIds.has(R);
      E.classList.toggle("ashlar-row-selected", D);
      const F = E.querySelector("[data-ashlar-table-row-select]");
      F && F.checked !== D && (F.checked = D);
    }
  }, k.prototype._ensureSpacers = function(E) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(E) && (this._topTd.setAttribute("colspan", E), this._bottomTd.setAttribute("colspan", E));
      return;
    }
    this._topSpacer = N(E), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = N(E), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, k.prototype._setSpacers = function(E, w) {
    this._topTd.style.height = E > 0 ? E + "px" : "0px", this._topSpacer.style.display = E > 0 ? "" : "none", this._bottomTd.style.height = w > 0 ? w + "px" : "0px", this._bottomSpacer.style.display = w > 0 ? "" : "none";
  }, k.prototype._growPool = function(E) {
    for (; this._rowPool.length < E; ) {
      const w = this._createTemplateRow();
      if (!w) break;
      this._rowPool.push(w), this.tbody.insertBefore(w, this._bottomSpacer);
    }
  }, k.prototype._assignPool = function(E, w, C) {
    const R = Math.min(C, E.length - w), D = v(this.tbody), F = S(D), P = [], U = [], z = /* @__PURE__ */ new Set();
    for (let X = 0; X < R; X++) {
      const rt = y(E[w + X]);
      P.push(rt);
      const at = F.take(rt);
      at && z.add(at), U.push(at);
    }
    De("ashlar-table", this.name, P, this.tbody);
    const K = D.filter(function(X) {
      return !z.has(X);
    });
    let $ = 0;
    const G = [];
    for (let X = 0; X < R; X++) {
      const rt = U[X] || K[$++] || this._createTemplateRow();
      if (!rt) break;
      G.push(rt);
    }
    this._rowPool = G, Et(this.tbody, [this._topSpacer].concat(G, [this._bottomSpacer]));
  }, k.prototype._showServerRows = function(E) {
    const w = new Map(this._rowPool.map(function(C) {
      return [C._ashlarRecord, C];
    }));
    this._rowPool = E.map(function(C) {
      const R = C.el || w.get(C) || I(C);
      return R && (C.el = R, R._ashlarRecord = C), R;
    }).filter(Boolean), Et(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, k.prototype._shiftRowPool = function(E) {
    const w = this._rowPool, C = Math.abs(E);
    if (!(C === 0 || C >= w.length))
      if (E > 0) {
        const R = w.splice(0, C);
        for (let D = 0; D < C; D++) this.tbody.insertBefore(R[D], this._bottomSpacer);
        w.push(...R);
      } else {
        const R = w.splice(w.length - C, C), D = w[0];
        for (let F = 0; F < C; F++) this.tbody.insertBefore(R[F], D);
        w.unshift(...R);
      }
  }, k.prototype._renderVirtual = function() {
    const E = this._filteredData, w = E.length;
    if (!this._rowHeight || !w) return;
    const C = this._scroll.metrics();
    let R = C.offset;
    if (this._vResized) {
      this._vResized = !1;
      const at = this._vEnd - this._vStart, ut = this._rowPool && this._rowPool[at - 1], At = ut ? (ut.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / at : 0;
      At && At !== this._rowHeight && (this._rowHeight = At, this._vStart = -1, this._vTop > 0 && (R = this._vTop * At));
    }
    const D = this._rowHeight;
    this._vTop = R / D;
    const F = bn(R, C.height, D, w), P = F.start, U = F.end;
    if (P === this._vStart && U === this._vEnd) return;
    const z = this._vStart, K = z >= 0;
    this._vStart = P, this._vEnd = U;
    const $ = this.ths.length || 1, G = U - P;
    this._ensureSpacers($), this._rowPool || (this._rowPool = []);
    const X = this._hasInitialSeed, rt = !X && !this._hasRowTemplate();
    if (X)
      this._showServerRows(E.slice(P, U)), this._setSpacers(F.topPadding, F.bottomPadding);
    else if (rt)
      this._setSpacers(F.topPadding, F.bottomPadding), this._rowPool = this._rowsFor(E.slice(P, U), $), Et(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      K ? (this._growPool(G), this._shiftRowPool(P - z)) : this._assignPool(E, P, G), this._setSpacers(F.topPadding, F.bottomPadding);
      for (let at = 0; at < this._rowPool.length; at++) {
        const ut = this._rowPool[at], At = P + at;
        if (at < G && At < w) {
          ut.style.display && (ut.style.display = "");
          const Kt = E[At];
          if (K && ut._ashlarRecord === Kt) continue;
          this._updateRow(ut, Kt);
        } else ut.style.display !== "none" && (ut.style.display = "none");
      }
    }
    this._lockColumnWidths(), this._selectable && (X ? this._restoreSelection() : this._updateSelectAll()), R !== C.offset && this._scroll.scrollBy(R - C.offset);
  }, k.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const E = this.ths.length || 1;
    let w = null, C = lt(this.dom, this.name + "-loading", "ashlar-table") || lt(this.dom, "table-loading", "ashlar-table");
    if (!C) {
      const R = this.dom.querySelector("template[data-ashlar-table-loading]");
      R && (C = document.importNode(R.content, !0));
    }
    if (C)
      if (C.tagName === "TR")
        w = C;
      else {
        const R = document.createElement("td");
        R.setAttribute("colspan", String(E)), R.appendChild(C);
        const D = document.createElement("tr");
        D.appendChild(R), w = D;
      }
    w ? (w.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(w)) : this.tbody.replaceChildren();
  }, k.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const E = this.ths.length || 1;
    let w = null, C = null;
    if (this.isDataDriven) {
      const R = this._lastTotal != null ? this._lastTotal : this._data.length, F = this.visibleCount === 0 && R > 0, P = F ? this.name + "-empty-filtered" : this.name + "-empty";
      if (C = lt(this.dom, P, "ashlar-table") || lt(this.dom, F ? "table-empty-filtered" : "table-empty", "ashlar-table"), !C) {
        const U = this.dom.querySelector("template[data-ashlar-table-empty]");
        if (U) {
          const z = F ? "search" : "initial", K = U.content.querySelector('[data-ashlar-table-empty-when="' + z + '"]') || U.content.firstElementChild;
          K && (C = document.importNode(K, !0));
        }
      }
    } else if (C = lt(this.dom, this.name + "-empty", "ashlar-table") || lt(this.dom, "table-empty", "ashlar-table"), !C) {
      const R = this.dom.querySelector("template[data-ashlar-table-empty]");
      R && (C = document.importNode(R.content, !0));
    }
    if (C)
      if (C.tagName === "TR")
        w = C;
      else {
        const R = document.createElement("td");
        R.setAttribute("colspan", String(E)), R.appendChild(C);
        const D = document.createElement("tr");
        D.appendChild(R), w = D;
      }
    w ? (w.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(w)) : this.tbody.replaceChildren(), q(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, k.prototype._markHtmlRow = function(E, w) {
    if (E._ashlarRecord = w, w.id != null && x(E, "data-ashlar-table-row-id", String(w.id)), this._selectable) {
      const C = E.getAttribute("data-ashlar-table-row-id"), R = C !== null && this.selectedIds.has(C);
      E.classList.toggle("ashlar-row-selected", R);
      const D = E.querySelector("[data-ashlar-table-row-select]");
      D && D.checked !== R && (D.checked = R);
    }
  }, k.prototype._buildRow = function(E) {
    if (this._hasRowTemplate()) {
      const w = this._cloneRow();
      if (w)
        return this._bindRow(w, E), w;
    }
    if (E && E.html) {
      const w = I(E);
      return w && (w._ashlarHtml = E.html, w._ashlarHtmlKey = Oe(E, "data-ashlar-table-row-id"), this._markHtmlRow(w, E)), w;
    }
    return kt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, k.prototype._rowsFor = function(E, w) {
    const C = this._hasRowTemplate(), R = C ? S(v(this.tbody)) : null, D = C ? null : L(this.tbody), F = [], P = [];
    let U = !1;
    for (let z = 0; z < E.length; z++) {
      const K = E[z];
      if (K === null) {
        P.push(this._buildPlaceholderRow(w));
        continue;
      }
      if (C) {
        const $ = y(K);
        F.push($);
        let G = R.take($);
        G ? this._bindRow(G, K) : G = this._buildRow(K), G && P.push(G);
      } else if (K && K.html) {
        const $ = Oe(K, "data-ashlar-table-row-id");
        F.push($);
        let G = null;
        if ($ !== null) {
          const X = D.keyed.take($);
          X && X._ashlarHtml === K.html && (G = X);
        } else {
          const X = D.unkeyed.get(K);
          X && X._ashlarHtml === K.html && (D.unkeyed.delete(K), G = X);
        }
        G || (G = I(K), G && (G._ashlarHtml = K.html, G._ashlarHtmlKey = $)), G && (this._markHtmlRow(G, K), P.push(G));
      } else U || (U = !0, kt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return De("ashlar-table", this.name, F, this.tbody), P;
  }, k.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Nr(this, "ashlar-table:request-data", "table");
  }, k.prototype._enterWindowedMode = function() {
    const E = this, w = this.dom;
    this._onCacheChange = function() {
      E._cache !== C || w.getAttribute("data-ashlar-table-source") !== E._boundSource || (E.totalCount = E._cache.grandTotal, E.visibleCount = E._cache.logicalTotal, E._lastTotal = E._cache.grandTotal, E.isLoaded = !0, E._initialLoaded = !0, E._vStart = -1, E._vEnd = -1, E._render(), E._updateFooter(), q(w, "ashlar-table:rendered", {
        table: E.name,
        total: E.totalCount,
        visible: E.visibleCount
      }));
    }, this._renderBatch = Ht(this._onCacheChange);
    const C = this._cache = ra({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(R, D, F) {
        w.getAttribute("data-ashlar-table-source") === E._boundSource && q(w, "ashlar-table:request-data", {
          table: E.name,
          sort: R.sort,
          filters: R.filters,
          search: R.search,
          offset: D,
          limit: F,
          queryGen: E._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectAllCheckbox && ft(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, k.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const E = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: E, filtered: E });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, k.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Yt(this._authoredVisibility, this._selectAllCheckbox);
  }, k.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, k.prototype._measureWindowedRow = function() {
    const E = this._cache.peek(), w = E ? this._buildRow(E) : null;
    if (!w || !this.tbody) return 0;
    this.tbody.appendChild(w);
    const C = w.offsetHeight || 40;
    return w.remove(), C;
  }, k.prototype._buildPlaceholderRow = function(E) {
    const w = document.createElement("tr");
    w.className = "ashlar-table__placeholder", w.setAttribute("aria-hidden", "true"), w.style.height = this._rowHeight + "px";
    const C = document.createElement("td");
    return C.setAttribute("colspan", E), w.appendChild(C), w;
  }, k.prototype._renderWindowed = function() {
    const E = this._cache;
    if (this.isLoaded && E.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), this._vResized) {
      this._vResized = !1;
      const P = this._measureWindowedRow();
      P && P !== this._rowHeight && (this._rowHeight = P, this._vStart = -1);
    }
    const w = E.logicalTotal;
    if (!this._rowHeight || !w) return;
    const C = this._scroll.metrics(), R = bn(C.offset, C.height, this._rowHeight, w);
    if (R.start === this._vStart && R.end === this._vEnd) return;
    this._vStart = R.start, this._vEnd = R.end;
    const D = this.ths.length || 1, F = [];
    for (let P = R.start; P < R.end; P++) F.push(E.has(P) ? E.get(P) : null);
    this._ensureSpacers(D), this._setSpacers(R.topPadding, R.bottomPadding), Et(this.tbody, [this._topSpacer].concat(this._rowsFor(F, D), [this._bottomSpacer])), this._lockColumnWidths(), E.ensure(R.start, R.end);
  }, k.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const E = this.tbody.querySelectorAll("[data-ashlar-table-row]"), w = [];
    for (let R = 0; R < E.length; R++) {
      const D = E[R].getAttribute("data-ashlar-table-row-id");
      D != null && w.push(D);
    }
    const C = Ts(w, this.selectedIds);
    this._selectAllCheckbox.checked = C.isAllSelected, this._selectAllCheckbox.indeterminate = C.isIndeterminate;
  }, k.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const E = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let w = 0; w < E.length; w++) {
      const C = E[w].getAttribute("data-ashlar-table-row-id"), R = C != null && this.selectedIds.has(C);
      E[w].classList.toggle("ashlar-row-selected", R);
      const D = E[w].querySelector("[data-ashlar-table-row-select]");
      D && (D.checked = R);
    }
    this._updateSelectAll();
  }, Object.defineProperty(k.prototype, "selectedCount", {
    get: function() {
      return this.selectedIds.size;
    },
    set: function() {
    }
  }), k.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const E = this;
    if (this._onSelectionChange = function(w) {
      const C = w.target.closest("[data-ashlar-table-row-select]");
      if (!C) return;
      const R = C.closest("[data-ashlar-table-row]");
      if (!R) return;
      const D = R.getAttribute("data-ashlar-table-row-id");
      if (D == null) {
        C.checked = !1;
        return;
      }
      E.selectedIds = Sr(E.selectedIds, D, C.checked), R.classList.toggle("ashlar-row-selected", C.checked), E.selectedCount = E.selectedIds.size, E._updateSelectAll(), E._updateFooter(), q(E.dom, "ashlar-table:select", {
        table: E.name,
        selectedIds: E.selectedIds,
        count: E.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const w = document.createElement("input");
      w.type = "checkbox";
      const C = E.dom.querySelector('[data-ashlar-table-dict="select-all"]'), R = E.dom.getAttribute("data-ashlar-table-select-all-label") || (C ? C.textContent.trim() : null) || "Select all";
      w.setAttribute("aria-label", R), this._selectAllCheckbox.appendChild(w), this._selectAllCheckbox = w, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const w = E._selectAllCheckbox.checked, C = E.tbody ? E.tbody.querySelectorAll("[data-ashlar-table-row]") : [], R = [];
      for (let D = 0; D < C.length; D++) {
        const F = C[D].getAttribute("data-ashlar-table-row-id"), P = C[D].querySelector("[data-ashlar-table-row-select]");
        F != null && (R.push(F), C[D].classList.toggle("ashlar-row-selected", w), P && (P.checked = w));
      }
      E.selectedIds = cn(E.selectedIds, R, w), E.selectedCount = E.selectedIds.size, q(E.dom, "ashlar-table:select-all", {
        table: E.name,
        selected: w
      }), q(E.dom, "ashlar-table:select", {
        table: E.name,
        selectedIds: E.selectedIds,
        count: E.selectedCount
      }), E._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ft(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let C = 0; C < w.length; C++) {
        const R = w[C].querySelector("[data-ashlar-table-row-select]"), D = w[C].getAttribute("data-ashlar-table-row-id");
        R && R.checked && D != null && (E.selectedIds = Sr(E.selectedIds, D, !0), w[C].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, k.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Yt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = cn(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const E = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let w = 0; w < E.length; w++) {
          E[w].classList.remove("ashlar-row-selected");
          const C = E[w].querySelector("[data-ashlar-table-row-select]");
          C && (C.checked = !1);
        }
      }
      for (let E = 0; E < this._data.length; E++) {
        const w = this._data[E] && this._data[E].el;
        if (w) {
          w.classList.remove("ashlar-row-selected");
          const C = w.querySelector("[data-ashlar-table-row-select]");
          C && (C.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, k.prototype._updateFooter = function() {
    let E = 0, w = 0;
    this.isDataDriven ? (E = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount) : (E = this._data.length, w = this._filteredData.length);
    const C = w < E;
    if (this._totalSpan && T(this._totalSpan, E), this._filteredSpan && T(this._filteredSpan, C ? w : null), this._filteredWrap && ft(this._authoredVisibility, this._filteredWrap, !C), this._selectedSpan) {
      const R = this.selectedIds ? this.selectedIds.size : 0;
      T(this._selectedSpan, R > 0 ? R : null), this._selectedWrap && ft(this._authoredVisibility, this._selectedWrap, R === 0);
    }
  }, k.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, k.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const E = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), E && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._disposeResizeHandles(), this._unlockColumnWidths(), this._colgroup = null, this._resizeMode && (this.table.style.width = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const w of Array.from(this._authoredVisibility.keys())) Yt(this._authoredVisibility, w);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, V(t, e, k, "ashlar-table", {
    attributes: m,
    persist: { attr: l, hashActive: null }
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
  function o(f) {
    if (f._emptyEl) return f._emptyEl;
    const g = f.dom.querySelector("template[data-ashlar-table-empty]");
    if (!g) return null;
    const u = g.content.firstElementChild;
    if (!u) return null;
    const p = document.importNode(u, !0);
    p.setAttribute("data-ashlar-table-empty", ""), p.classList.add("hidden"), p.hidden = !0;
    const b = f.dom.querySelector("table");
    return b ? ((b.closest(".table-container") || b).insertAdjacentElement("afterend", p), f._emptyEl = p, p) : null;
  }
  function d(f) {
    const g = f.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ashlar-table") || g.parentElement && g.parentElement.hasAttribute("data-ashlar-table") || !f.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const p = o(f);
    if (!p) return;
    const b = g.querySelectorAll("tbody tr");
    let m = !1;
    for (let _ = 0; _ < b.length; _++) {
      const A = b[_];
      if (!A.hasAttribute("data-ashlar-table-empty") && a(A)) {
        m = !0;
        break;
      }
    }
    b.length > 0 && !m ? (p.classList.remove("hidden"), p.hidden = !1) : (p.classList.add("hidden"), p.hidden = !0);
  }
  function i(f) {
    const g = f.dom.querySelector("table");
    if (!g || g.hasAttribute("data-ashlar-table") || g.parentElement && g.parentElement.hasAttribute("data-ashlar-table") || !f.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const p = g.querySelector("tbody") || g, b = new MutationObserver(function() {
      d(f);
    });
    b.observe(p, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), f._emptyObserver = b, d(f);
  }
  function l(f) {
    return this.dom = f, this._emptyEl = null, this._emptyObserver = null, c(this), i(this), this;
  }
  function s(f, g) {
    const u = g ? '[data-ashlar-search-for="' + g + '"]' : "[data-ashlar-search-for]", p = f.querySelector(u) || document.querySelector(u);
    return p ? p.tagName === "INPUT" || p.tagName === "TEXTAREA" ? p : p.querySelector("input, textarea") : null;
  }
  function r(f, g) {
    if (g) {
      const p = f.querySelectorAll('[data-ashlar-filter="' + g + '"]');
      if (p.length > 0) return p;
      const b = document.querySelectorAll('[data-ashlar-filter="' + g + '"]');
      if (b.length > 0) return b;
    }
    const u = f.querySelectorAll("[data-ashlar-filter]");
    return u.length > 0 ? u : document.querySelectorAll("[data-ashlar-filter]");
  }
  function c(f) {
    const g = f.dom;
    function u(p) {
      const b = p.target;
      if (b && b.hasAttribute && (b.hasAttribute("data-ashlar-table") || b.tagName === "TABLE")) return b;
      const m = p.detail && p.detail.targetId || b && b.id;
      if (!m) return null;
      const h = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(m) : m.replace(/(["\\])/g, "\\$1");
      return g.querySelector('[data-ashlar-table-source="' + h + '"]') || g.querySelector('[data-ashlar-table="' + h + '"]') || (g.id === m ? g : null) || document.getElementById(m);
    }
    f._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. The header funnel is not touched either: its active look is
      // CSS on the filter root's own data-ashlar-filter-values, read through the
      // trigger + popover adjacency. What is left is the plain-table empty state.
      filter: function(p) {
        p.detail && u(p) && d(f);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(p) {
        const b = p.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!b) return;
        const m = b.closest("[data-ashlar-table], table") || g.querySelector("[data-ashlar-table], table");
        if (!m) return;
        const h = m.ashlarTable && m.ashlarTable.name || m.id, _ = m.getAttribute("data-ashlar-table-source") || m.id, A = _ ? document.getElementById(_) || g.querySelector('[data-ashlar-data-coordinator="' + _ + '"]') : null;
        if (A && A.hasAttribute("data-ashlar-search"))
          A.setAttribute("data-ashlar-search", "");
        else {
          const y = s(g, _);
          y && y.value !== "" && (y.value = "", y.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const T = A && A.hasAttribute("data-ashlar-data-coordinator") ? A : A && A.closest ? A.closest("[data-ashlar-data-coordinator]") : null;
        T && T.getAttribute("data-ashlar-data-coordinator-search") && T.setAttribute("data-ashlar-data-coordinator-search", "");
        const x = r(g, _);
        for (let y = 0; y < x.length; y++) {
          if (x[y].hasAttribute("data-ashlar-filter-range")) {
            x[y].removeAttribute("data-ashlar-filter-values");
            continue;
          }
          const v = x[y].querySelector("[data-ashlar-filter-reset]");
          if (!v) continue;
          const S = x[y].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!v.checked || S) && (v.checked = !0, v.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        m.ashlarTable && !m.hasAttribute("data-ashlar-table-source") && q(m, "ashlar-table:request-clear-filters", { table: h }), d(f);
      }
    }, g.addEventListener("ashlar-filter:change", f._handlers.filter), g.addEventListener("click", f._handlers.clear);
  }
  l.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, V(t, e, l, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(y) {
    var v;
    (v = y[e]) == null || v._syncSource();
  }
  function l(y) {
    const v = y[e];
    v && (v._selectable ? v._enableSelection() : v._disableSelection());
  }
  function s(y) {
    const v = y[e];
    if (!v || !v.isDataDriven || y.getAttribute("data-ashlar-list-source") !== v._boundSource) return;
    const S = y.hasAttribute("data-ashlar-list-window");
    S && !v._windowed ? (v._queryGen++, v._data = [], v._filteredData = [], v._hasInitialSeed = !1, v._enterWindowedMode(), v._kickWindowInitial()) : !S && v._windowed ? v._exitWindowedMode() : S && v._windowed && v._cache.configure({ windowSize: v._windowSize });
  }
  function r(y) {
    const v = y[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ pageSize: v._windowPage });
  }
  function c(y) {
    const v = y[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ threshold: v._windowThreshold });
  }
  function f(y) {
    const v = y[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || !(v._declaredTotal >= 0) || v._cache.setGrandTotal(v._declaredTotal);
  }
  const g = {
    "data-ashlar-list": { prop: "name", type: "string", read: Z, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: Z, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: Dt, effect: l, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: c, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: f, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, u = et(g);
  function p(y, v) {
    if (y == null || isNaN(y)) return "";
    try {
      return new Intl.NumberFormat(nt(v)).format(y);
    } catch {
      return String(y);
    }
  }
  function b(y) {
    if (!y) return 0;
    const v = getComputedStyle(y), S = parseFloat(v.marginTop) || 0, L = parseFloat(v.marginBottom) || 0;
    return y.offsetHeight + S + L;
  }
  function m(y) {
    return Array.from(y.children).filter((v) => v.tagName === "TEMPLATE");
  }
  function h(y) {
    return Array.from(y.children).filter((v) => v.tagName !== "TEMPLATE" && !v.classList.contains("ashlar-list__spacer"));
  }
  function _(y) {
    return y.id == null ? null : String(y.id);
  }
  function A(y, v) {
    let S = null;
    for (const L in v)
      (!(L in y) || y[L] !== v[L]) && (S || (S = {}), S[L] = v[L]);
    for (const L in y)
      if (!(L in v) || v[L] === void 0 && y[L] !== void 0) return !1;
    return S;
  }
  function T(y, v) {
    if (!y || !v || typeof v != "object") return !1;
    for (const S in v)
      if (S !== "html" && v[S] != null != (y[S] != null))
        return !1;
    for (const S in y)
      if (S !== "html" && v[S] != null != (y[S] != null))
        return !1;
    return !0;
  }
  function x(y) {
    this.dom = y, this._authoredVisibility = /* @__PURE__ */ new Map(), tt(this, y, u), this.tbody = y.querySelector("[data-ashlar-list-body]") || y, this._boundSource = y.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = y.querySelector("[data-ashlar-list-total]"), this._filteredSpan = y.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== y ? this._filteredSpan.parentElement : null), this._selectedSpan = y.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== y ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const v = this;
    return this._onSetSearch = function(S) {
      const L = (S.detail && S.detail.query != null ? S.detail.query : S.detail && S.detail.term != null ? S.detail.term : "").trim();
      if (v.isDataDriven)
        v.currentSearch = L, q(y, "ashlar-list:search", {
          list: v.name,
          query: v.currentSearch
        }), v._requestData();
      else {
        const I = L.toLowerCase();
        if (I === v._searchTerm) return;
        v._searchTerm = I, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(y, "ashlar-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, y.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(S) {
      S.preventDefault(), v._onSetSearch(S);
    }, y.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      v.isDataDriven ? (v.currentFilters = {}, v.currentSearch = "", q(y, "ashlar-list:clear-filters", { list: v.name }), v._requestData()) : (v._searchTerm = "", v._filters = {}, v._sortField = null, v._sortDir = null, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(y, "ashlar-list:filter", {
        term: "",
        matched: v._filteredData.length,
        total: v._data.length
      }));
    }, y.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      v._selectableActive && (v.selectedIds.clear(), v._restoreSelection(), v._updateFooter(), q(y, "ashlar-list:select", { list: v.name, selectedIds: v.selectedIds, count: 0 }));
    }, y.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = h(this.tbody)), this._bindSourceMode(!0), this;
  }
  x.prototype._bindSourceMode = function(y) {
    const v = this, S = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, S.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const I = L.detail || {};
      if (S.getAttribute("data-ashlar-list-source") !== v._boundSource || Xt(v, I)) return;
      const M = I.data || [], N = I.total != null ? I.total : M.length;
      if (v._hasInitialSeed && !v.isLoaded && M.length === 0 && N === 0)
        return;
      const k = typeof I.search == "string" ? I.search : v.currentSearch;
      if (v._windowed) {
        v._cache.ingest(I) && (v._resultSearch = k, S.classList.remove("ashlar-list--loading"), S.setAttribute("aria-busy", "false"));
        return;
      }
      v._resultSearch = k, v._data = M, v._lastTotal = N, v._lastFiltered = I.filtered != null ? I.filtered : v._data.length, v.totalCount = v._lastTotal, v.visibleCount = v._lastFiltered, v.isLoaded = !0, v._initialLoaded = !0, v._hasInitialSeed = !1, S.classList.remove("ashlar-list--loading"), S.setAttribute("aria-busy", "false"), v._vStart = -1, v._vEnd = -1, v._applyFilterAndSort(), v._render(), v._updateFooter(), q(S, "ashlar-list:rendered", {
        list: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      });
    }, S.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (S.getAttribute("data-ashlar-list-source") !== v._boundSource || Xt(v, L.detail)) return;
      const I = !!(L.detail && L.detail.loading);
      I && v._windowed && v._initialLoaded || (S.classList.toggle("ashlar-list--loading", I), S.setAttribute("aria-busy", I ? "true" : "false"), I && !v._initialLoaded && (v.isLoaded = !1));
    }, S.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(L) {
      S.getAttribute("data-ashlar-list-source") !== v._boundSource || Xt(v, L.detail) || !v._windowed || !v._cache || v._cache.release(L.detail && L.detail.offset);
    }, S.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !v._windowed || !v._cache || v._cache.revalidate();
    }, S.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !v._windowed || !v._cache || v._requestData();
    }, S.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), v.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, v._requestData());
    }, S.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(L) {
      if (L.target.closest("[data-ashlar-item-select]") || L.target.closest("[data-ashlar-item-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const I = L.target.closest("[data-ashlar-item]");
      if (!I) return;
      const M = I.getAttribute("data-ashlar-item-id"), N = I._ashlarRecord || {};
      q(S, "ashlar-list:item-click", {
        list: v.name,
        id: M,
        record: N
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(L) {
      const I = L.target.closest("[data-ashlar-item-action]");
      if (!I) return;
      const M = I.closest("[data-ashlar-item]");
      if (!M) return;
      const N = I.getAttribute("data-ashlar-item-action"), k = M.getAttribute("data-ashlar-item-id"), E = M._ashlarRecord || {};
      q(S, "ashlar-list:item-action", {
        list: v.name,
        id: k,
        action: N,
        record: E
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), y && h(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(S, "ashlar-list:request-data", {
      queryGen: v._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, h(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      h(v.tbody).length > 0 && (v._emptyObserver.disconnect(), v._emptyObserver = null, v._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const I = L.detail.key, M = L.detail.values || [];
      if (I) {
        if (Xe(I)) {
          v._rangeFilterWarned || (v._rangeFilterWarned = !0, j('[ashlar-list] Range filter "' + I + '" ignored: range filters need a data-store source (data-ashlar-list-source).', S));
          return;
        }
        if (M.length === 0)
          delete v._filters[I];
        else {
          const N = [];
          for (let k = 0; k < M.length; k++)
            N.push(M[k].toLowerCase());
          v._filters[I] = N;
        }
        v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(S, "ashlar-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, S.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(L) {
      if (!L.detail || L.detail.field == null) return;
      L.preventDefault();
      const I = L.detail.direction === "none" ? null : L.detail.direction;
      v._sortField = I === null ? null : L.detail.field, v._sortDir = I, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(S, "ashlar-list:sorted", {
        field: v._sortField,
        direction: L.detail && L.detail.direction,
        matched: v._filteredData.length,
        total: v._data.length
      });
    }, S.addEventListener("ashlar-sort:change", this._onSort));
  }, x.prototype._syncSource = function() {
    const y = this.dom.getAttribute("data-ashlar-list-source");
    y !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(v) {
      return v.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = y, this.isDataDriven = y !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, x.prototype._parseChildren = function() {
    const y = h(this.tbody);
    this._data = [], y.length > 0 && (this._itemHeight = b(y[0]) || 50);
    for (let v = 0; v < y.length; v++) {
      const S = y[v], L = S.getAttribute("data-ashlar-item-id") || S.getAttribute("id"), I = S.textContent.trim().toLowerCase();
      let M = null;
      if (this.isDataDriven) {
        M = {}, L != null && (M.id = L);
        const w = S.querySelectorAll("[data-ashlar-list-field]");
        for (let C = 0; C < w.length; C++) {
          const R = w[C], D = R.getAttribute("data-ashlar-list-field");
          D && (M[D] = Ct(R));
        }
      }
      const N = {}, k = S.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let w = 0; w < k.length; w++) {
        const C = k[w], R = C.getAttribute("data-ashlar-list-field") || C.getAttribute("data-ashlar-field");
        R && (N[R] = Ct(C));
      }
      for (let w = 0; w < S.attributes.length; w++) {
        const C = S.attributes[w];
        if (C.name.startsWith("data-") && !C.name.startsWith("data-ashlar-")) {
          const R = C.name.slice(5);
          R && (N[R] = C.value);
        }
      }
      const E = {
        id: L,
        searchText: I,
        fields: N,
        ...M || {},
        el: S,
        html: S.outerHTML
      };
      S._ashlarRecord = E, this._data.push(E);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, x.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const y = this._searchTerm, v = y ? y.split(/\s+/).filter(Boolean) : [], S = this._filters || {}, L = Object.keys(S).length > 0;
      if (v.length === 0 && !L ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(I) {
        if (v.length > 0 && !v.every(function(N) {
          return I.searchText && I.searchText.indexOf(N) !== -1;
        }))
          return !1;
        if (L)
          for (const M in S) {
            const N = S[M];
            if (N && N.length > 0) {
              const k = I.fields && I.fields[M] !== void 0 ? I.fields[M] : I[M] !== void 0 ? I[M] : null, E = k != null ? String(k).toLowerCase() : "";
              if (N.indexOf(E) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const I = this._sortField, M = this._sortDir === "desc" ? -1 : 1, N = typeof Intl < "u" ? new Intl.Collator(nt(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(w) {
          return w.fields && w.fields[I] !== void 0 ? w.fields[I] : w[I];
        }), E = $e(k);
        this._filteredData.sort(function(w, C) {
          const R = w.fields && w.fields[I] !== void 0 ? w.fields[I] : w[I], D = C.fields && C.fields[I] !== void 0 ? C.fields[I] : C[I];
          return Qe(R, D, E, N) * M;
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
        const y = this._lastTotal, v = this.visibleCount;
        if (y === 0 || this._filteredData.length === 0 || v === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Be ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const y = this._filteredData.length;
        y === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : y > Be ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, x.prototype._renderAll = function() {
    const y = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const v = this._itemsFor(this._filteredData);
      Ue(this.tbody, function() {
        y._mount(v, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const v = this._filteredData, S = [];
      for (let L = 0; L < v.length; L++) {
        const I = v[L].el || this._parseHtmlItem(v[L].html);
        I && (v[L].el = I, I._ashlarRecord = v[L], S.push(I));
      }
      Ue(this.tbody, function() {
        y._mount(S, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, x.prototype._spacer = function(y, v) {
    if (v <= 0) return null;
    let S = this[y];
    return S || (S = this[y] = document.createElement(this.isUl ? "li" : "div"), S.className = "ashlar-list__spacer", S.setAttribute("aria-hidden", "true")), S.style.height = v + "px", S;
  }, x.prototype._mount = function(y, v, S) {
    const L = m(this.tbody), I = this._spacer("_spacerTop", v), M = this._spacer("_spacerBottom", S);
    I && L.push(I);
    for (let N = 0; N < y.length; N++) L.push(y[N]);
    M && L.push(M), Et(this.tbody, L);
  }, x.prototype._readGridLayout = function() {
    const y = getComputedStyle(this.tbody), v = y.gridTemplateColumns;
    let S = 1;
    if (v && v !== "none") {
      const I = v.trim().split(/\s+/).filter(Boolean);
      I.length > 0 && (S = I.length);
    }
    const L = parseFloat(y.rowGap);
    return { columns: S, rowGap: isNaN(L) ? 0 : L };
  }, x.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let y = this.tbody.querySelector("[data-ashlar-item]");
      if (y) {
        this._itemHeight = b(y) || 50;
        return;
      }
      const v = this._windowed ? this._cache.peek() : this._data[0];
      v ? y = this._buildItem(v) : this._windowed && (y = this._buildPlaceholderItem()), y && (this._mount([y], 0, 0), this._itemHeight = b(y) || 50, this._mount([], 0, 0));
    } else {
      const y = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      y && (this._itemHeight = b(y) || 50);
    }
  }, x.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const y = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = sa({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        y._windowed ? y._renderWindowed() : y._renderVirtual();
      },
      onResize: function() {
        y._itemHeight = 0, y._measureItemHeight(), y._vStart = -1, y._vEnd = -1;
      }
    });
  }, x.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, x.prototype._nextWindow = function(y) {
    const v = this._scroll.metrics(), S = this._readGridLayout(), L = bn(v.offset, v.height, this._itemHeight + S.rowGap, y, aa, S.columns);
    return L.start === this._vStart && L.end === this._vEnd ? null : (this._vStart = L.start, this._vEnd = L.end, L);
  }, x.prototype._renderVirtual = function() {
    const y = this._filteredData;
    if (!this._itemHeight || !y.length) return;
    const v = this._nextWindow(y.length);
    if (v)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(y.slice(v.start, v.end)), v.topPadding, v.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const S = [];
        for (let L = v.start; L < v.end; L++) {
          const I = y[L].el || this._parseHtmlItem(y[L].html);
          I && (y[L].el = I, I._ashlarRecord = y[L], S.push(I));
        }
        this._mount(S, v.topPadding, v.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, x.prototype._buildPlaceholderItem = function() {
    const y = document.createElement(this.isUl ? "li" : "div");
    return y.className = "ashlar-list__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._itemHeight + "px", y;
  }, x.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const y = this._nextWindow(this._cache.logicalTotal);
    if (!y) return;
    const v = [];
    for (let S = y.start; S < y.end; S++) v.push(this._cache.has(S) ? this._cache.get(S) : null);
    this._mount(this._itemsFor(v), y.topPadding, y.bottomPadding), this._cache.ensure(y.start, y.end);
  }, x.prototype._showEmptyState = function() {
    let y = null;
    if (this.isDataDriven) {
      const v = this._lastTotal != null ? this._lastTotal : this._data.length, L = this.visibleCount === 0 && v > 0, I = L ? this.name + "-empty-filtered" : this.name + "-empty";
      if (y = lt(this.dom, I, "ashlar-list"), !y) {
        const M = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (M) {
          const N = L ? "search" : "initial", k = M.content.querySelector(`[data-ashlar-empty-when="${N}"]`) || M.content.firstElementChild;
          k && (y = document.importNode(k, !0));
        }
      }
    } else {
      const v = this.dom.querySelector(`template[${n}]`);
      if (v) {
        const S = v.content.firstElementChild;
        S && (y = document.importNode(S, !0));
      }
    }
    if (y)
      if (y.tagName === "LI" || y.tagName === "TR")
        this._mount([y], 0, 0);
      else {
        const v = document.createElement(this.isUl ? "li" : "div");
        v.appendChild(y), this._mount([v], 0, 0);
      }
    else
      this._mount([], 0, 0);
    q(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, x.prototype._hasRowTemplate = function() {
    const y = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(y + ", template[data-ashlar-item]") || document.querySelector(y));
  }, x.prototype._parseHtmlItem = function(y) {
    if (!y) return null;
    const v = document.createElement(this.isUl ? "ul" : "div");
    return v.innerHTML = y, v.firstElementChild;
  }, x.prototype._itemsFor = function(y) {
    const v = this._hasRowTemplate(), S = Jt(), L = Jt(), I = /* @__PURE__ */ new Map(), M = Jt();
    for (let E = this.tbody.firstElementChild; E; E = E.nextElementSibling)
      E._ashlarTokens ? S.add(_(E._ashlarSeen), E) : E._ashlarHtml !== void 0 ? E._ashlarHtmlKey !== null ? L.add(E._ashlarHtmlKey, E) : E._ashlarRecord && I.set(E._ashlarRecord, E) : E._ashlarGenerated && M.add(_(E._ashlarSeen), E);
    const N = [], k = [];
    for (let E = 0; E < y.length; E++) {
      const w = y[E];
      if (w === null) {
        k.push(this._buildPlaceholderItem());
        continue;
      }
      if (v) {
        const C = _(w);
        N.push(C);
        const R = S.take(C), D = R && this._reuseItem(R, w) || this._buildTemplateItem(w);
        D && k.push(D);
      } else if (w && w.html) {
        const C = Oe(w, "data-ashlar-item-id");
        N.push(C);
        let R = null;
        if (C !== null) {
          const D = L.take(C);
          D && D._ashlarHtml === w.html && (R = D);
        } else {
          const D = I.get(w);
          D && D._ashlarHtml === w.html && (I.delete(w), R = D);
        }
        R || (R = this._parseHtmlItem(w.html), R && (R._ashlarHtml = w.html, R._ashlarHtmlKey = C)), R && (this._markHtmlItem(R, w), k.push(R));
      } else {
        const C = _(w);
        N.push(C);
        const R = M.take(C), D = R && this._reuseGeneratedItem(R, w) || this._buildGeneratedItem(w);
        D && k.push(D);
      }
    }
    return De("ashlar-list", this.name, N, this.tbody), k;
  }, x.prototype._reuseItem = function(y, v) {
    const S = A(y._ashlarSeen, v);
    return S === !1 ? null : (S !== null && (mn(y._ashlarTokens, v), dt(y, S)), this._markItem(y, v), y);
  }, x.prototype._reuseGeneratedItem = function(y, v) {
    if (!T(y._ashlarSeen, v)) return null;
    const S = A(y._ashlarSeen, v);
    return S === !1 ? null : (S !== null && dt(y, S), this._markItem(y, v), y);
  }, x.prototype._buildTemplateItem = function(y) {
    let v = lt(this.dom, this.name + "-row", "ashlar-list");
    if (!v) {
      const L = this.dom.querySelector("template[data-ashlar-item]");
      L && (v = document.importNode(L.content, !0));
    }
    const S = v ? v.querySelector("[data-ashlar-item]") || v.firstElementChild : null;
    return S ? (S._ashlarTokens = jr(S), mn(S._ashlarTokens, y), dt(S, y), this._markItem(S, y), S) : null;
  }, x.prototype._buildGeneratedItem = function(y) {
    const v = document.createElement(this.isUl ? "li" : "div");
    if (v.setAttribute("data-ashlar-item", ""), v._ashlarGenerated = !0, y && typeof y == "object") {
      for (const S in y)
        if (S !== "html" && y[S] != null) {
          const L = document.createElement("span");
          L.setAttribute("data-ashlar-field", S), L.textContent = String(y[S]), v.appendChild(L);
        }
    }
    return this._markItem(v, y), v;
  }, x.prototype._buildItem = function(y) {
    if (this._hasRowTemplate()) {
      const v = this._buildTemplateItem(y);
      if (v) return v;
    }
    if (y && y.html) {
      const v = this._parseHtmlItem(y.html);
      return v && (v._ashlarHtml = y.html, v._ashlarHtmlKey = Oe(y, "data-ashlar-item-id"), this._markHtmlItem(v, y)), v;
    }
    return this._buildGeneratedItem(y);
  }, x.prototype._markItem = function(y, v) {
    y._ashlarRecord = v, (y._ashlarTokens || y._ashlarGenerated) && (y._ashlarSeen = Object.assign({}, v));
    const S = _(v);
    if (S === null ? y.removeAttribute("data-ashlar-item-id") : y.getAttribute("data-ashlar-item-id") !== S && y.setAttribute("data-ashlar-item-id", S), this._selectable) {
      const L = S !== null && this.selectedIds.has(S);
      y.classList.toggle("ashlar-item-selected", L);
      const I = y.querySelector("[data-ashlar-item-select]");
      I && I.checked !== L && (I.checked = L);
    }
  }, x.prototype._markHtmlItem = function(y, v) {
    if (y._ashlarRecord = v, v.id != null) {
      const S = String(v.id);
      y.getAttribute("data-ashlar-item-id") !== S && y.setAttribute("data-ashlar-item-id", S);
    }
    if (this._selectable) {
      const S = y.getAttribute("data-ashlar-item-id"), L = S !== null && this.selectedIds.has(S);
      y.classList.toggle("ashlar-item-selected", L);
      const I = y.querySelector("[data-ashlar-item-select]");
      I && I.checked !== L && (I.checked = L);
    }
  }, x.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let v = 0; v < y.length; v++) {
      const S = y[v].getAttribute("data-ashlar-item-id"), L = S != null && this.selectedIds.has(String(S));
      y[v].classList.toggle("ashlar-item-selected", L);
      const I = y[v].querySelector("[data-ashlar-item-select]");
      I && (I.checked = L);
    }
    this._updateSelectAll();
  }, x.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const y = this;
    this._onSelectionChange = function(v) {
      const S = v.target.closest("[data-ashlar-item-select]");
      if (!S) return;
      const L = S.closest("[data-ashlar-item]");
      if (!L) return;
      const I = L.getAttribute("data-ashlar-item-id");
      if (I == null) {
        S.checked = !1;
        return;
      }
      S.checked ? (y.selectedIds.add(String(I)), L.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(I)), L.classList.remove("ashlar-item-selected")), y._updateSelectAll(), y._updateFooter(), q(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const v = y._selectAllCheckbox.checked, S = y.tbody.querySelectorAll("[data-ashlar-item]");
      for (let L = 0; L < S.length; L++) {
        const I = S[L], M = I.getAttribute("data-ashlar-item-id"), N = I.querySelector("[data-ashlar-item-select]");
        M != null && (v ? (y.selectedIds.add(String(M)), I.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(M)), I.classList.remove("ashlar-item-selected")), N && (N.checked = v));
      }
      q(y.dom, "ashlar-list:select-all", { list: y.name, selected: v }), q(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      }), y._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ft(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, x.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), Yt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const y = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let v = 0; v < y.length; v++) {
          y[v].classList.remove("ashlar-item-selected");
          const S = y[v].querySelector("[data-ashlar-item-select]");
          S && (S.checked = !1);
        }
      }
      for (let y = 0; y < this._data.length; y++) {
        const v = this._data[y] && this._data[y].el;
        if (v) {
          v.classList.remove("ashlar-item-selected");
          const S = v.querySelector("[data-ashlar-item-select]");
          S && (S.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, x.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    let v = !0, S = !1;
    for (let L = 0; L < y.length; L++) {
      const I = y[L].getAttribute("data-ashlar-item-id");
      if (I != null && (S = !0, !this.selectedIds.has(I))) {
        v = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = S && v;
  }, x.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Nr(this, "ashlar-list:request-data", "list");
  }, x.prototype._enterWindowedMode = function() {
    const y = this, v = this.dom;
    this._onCacheChange = function() {
      y._cache !== S || v.getAttribute("data-ashlar-list-source") !== y._boundSource || (y.totalCount = y._cache.grandTotal, y.visibleCount = y._cache.logicalTotal, y._lastTotal = y._cache.grandTotal, y.isLoaded = !0, y._initialLoaded = !0, y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), q(v, "ashlar-list:rendered", {
        list: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      }));
    }, this._renderBatch = Ht(this._onCacheChange);
    const S = this._cache = ra({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, I, M) {
        v.getAttribute("data-ashlar-list-source") === y._boundSource && q(v, "ashlar-list:request-data", {
          list: y.name,
          sort: L.sort,
          filters: L.filters,
          search: L.search,
          offset: I,
          limit: M,
          queryGen: y._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && ft(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, x.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const y = this._declaredTotal, v = y > 0 ? y : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: v,
        filtered: v
      });
    } else
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, x.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && Yt(this._authoredVisibility, this._selectAllCheckbox);
  }, x.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, x.prototype._updateFooter = function() {
    let y = 0, v = 0;
    this.isDataDriven ? (y = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount) : (y = this._data.length, v = this._filteredData.length);
    const S = v < y;
    if (this._totalSpan && (this._totalSpan.textContent = p(y, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = S ? p(v, this.dom) : ""), this._filteredWrap && ft(this._authoredVisibility, this._filteredWrap, !S), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = L > 0 ? p(L, this.dom) : "", this._selectedWrap && ft(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, x.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, x.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const y = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), y && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const v of Array.from(this._authoredVisibility.keys())) Yt(this._authoredVisibility, v);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, V(t, e, x, "ashlar-list", {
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
  }, o = "http://www.w3.org/2000/svg", d = 36, i = 16, l = 2 * Math.PI * i;
  function s(g) {
    return this.dom = g, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, c.call(this), f.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(g, u) {
    const p = document.createElementNS(o, g);
    for (const [b, m] of Object.entries(u))
      p.setAttribute(b, m);
    return p;
  }
  function c() {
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
      "stroke-dasharray": l,
      "stroke-dashoffset": l,
      transform: "rotate(-90 " + d / 2 + " " + d / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function f() {
    const g = this.dom.getAttribute("data-ashlar-circular-progress"), u = this.dom.getAttribute("data-ashlar-circular-progress-max"), p = fa(g, u || 100), b = l - p.percentage / 100 * l;
    this.progressCircle.setAttribute("stroke-dashoffset", b);
    const m = this.dom.getAttribute("data-ashlar-circular-progress-label"), h = m !== null ? m : Math.round(p.percentage) + "%";
    this.labelEl.textContent = h, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(p.min)), this.dom.setAttribute("aria-valuemax", String(p.max)), this.dom.setAttribute("aria-valuenow", String(p.clampedValue)), this.dom.setAttribute("aria-valuetext", h), q(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: p.value,
      max: p.max,
      percentage: p.percentage
    });
  }
  V(t, e, s, "ashlar-circular-progress", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle", o = "cubic-bezier(0.4, 0, 0.2, 1)";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
    "data-ashlar-sortable": { effect: l, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function i(s) {
    this.dom = s, this.isEnabled = s.getAttribute(t) !== "disabled", this._dragging = null, this._handle = null, this._pointerId = null, this._startIndex = -1, this._raf = 0, this._lastEvent = null, this._rects = null, this._listTop = 0, this._animations = /* @__PURE__ */ new Set(), s.setAttribute("aria-roledescription", "sortable list");
    const r = this;
    return this._onPointerDown = function(c) {
      r.isEnabled && r._handlePointerDown(c);
    }, s.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(c) {
      const f = c.target.closest("[" + n + "]");
      !f || !s.contains(f) || (c.preventDefault(), c.stopPropagation());
    }, s.addEventListener("click", this._onHandleClick, !0), this._onPointerMove = function(c) {
      r._lastEvent = c, !r._raf && (r._raf = requestAnimationFrame(function() {
        r._raf = 0, r._handlePointerMove(r._lastEvent);
      }));
    }, this._onPointerUp = function(c) {
      r._handlePointerEnd(c, !0);
    }, this._onPointerCancel = function(c) {
      r._handlePointerEnd(c, !1);
    }, this;
  }
  i.prototype.destroy = function() {
    this.dom[e] && (this._dragging && (this._placeAt(this._startIndex, !1), this._endDrag()), this._cancelAnimations(), this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), this.dom.removeAttribute("aria-roledescription"), delete this.dom[e]);
  }, i.prototype._handlePointerDown = function(s) {
    let r = s.target.closest("[" + n + "]"), c;
    if (r) {
      for (c = r; c && c.parentElement !== this.dom; )
        c = c.parentElement;
      if (!c || c.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (c = s.target; c && c.parentElement !== this.dom; )
        c = c.parentElement;
      if (!c || c.parentElement !== this.dom) return;
      r = c;
    }
    const g = Array.from(this.dom.children).indexOf(c);
    Y(this.dom, "ashlar-sortable:before-drag", {
      item: c,
      index: g
    }).defaultPrevented || (s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation(), r.setPointerCapture(s.pointerId), this._cancelAnimations(), this._dragging = c, this._handle = r, this._pointerId = s.pointerId, this._startIndex = g, c.classList.add("ashlar-sortable--dragging"), c.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), q(this.dom, "ashlar-sortable:drag-start", {
      item: c,
      index: g
    }), this._cacheLayout(Array.from(this.dom.children)), r.addEventListener("pointermove", this._onPointerMove), r.addEventListener("pointerup", this._onPointerUp), r.addEventListener("pointercancel", this._onPointerCancel));
  }, i.prototype._handlePointerMove = function(s) {
    this._dragging && (s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation(), this._applyPointer(s.clientY));
  }, i.prototype._applyPointer = function(s) {
    const r = this._dragging, c = Array.from(this.dom.children), f = this.dom.getBoundingClientRect().top - this._listTop;
    let g = 0, u = null;
    for (let p = 0; p < c.length; p++) {
      const b = c[p];
      if (b === r) continue;
      const m = this._rects.get(b), h = m.top + f, _ = h + m.height / 2;
      if (s >= h && s < _) {
        u = g;
        break;
      }
      if (s >= _ && s <= h + m.height) {
        u = g + 1;
        break;
      }
      g++;
    }
    u !== null && this._placeAt(u, !0);
  }, i.prototype._placeAt = function(s, r) {
    const c = this._dragging, f = this.dom, g = Array.from(f.children), u = g.indexOf(c);
    if (s === u) return;
    const p = r && typeof c.animate == "function" && !te(), b = p ? this._readRects(g) : null;
    if (this._cancelAnimations(), s > u)
      for (let h = u + 1; h <= s; h++) f.insertBefore(g[h], c);
    else {
      const h = c.nextElementSibling;
      for (let _ = s; _ < u; _++) f.insertBefore(g[_], h);
    }
    if (!r) return;
    const m = this._cacheLayout(g);
    p && this._flip(g, b, m);
  }, i.prototype._readRects = function(s) {
    const r = /* @__PURE__ */ new Map();
    for (let c = 0; c < s.length; c++) r.set(s[c], s[c].getBoundingClientRect());
    return r;
  }, i.prototype._cacheLayout = function(s) {
    return this._rects = this._readRects(s), this._listTop = this.dom.getBoundingClientRect().top, this._rects;
  }, i.prototype._flip = function(s, r, c) {
    const f = this;
    for (let g = 0; g < s.length; g++) {
      const u = s[g], p = r.get(u).top - c.get(u).top;
      if (p === 0) continue;
      const b = u.animate(
        [{ translate: "0 " + p + "px" }, { translate: "0 0" }],
        { duration: 180, easing: o }
      );
      this._animations.add(b), b.onfinish = function() {
        f._animations.delete(b);
      };
    }
  }, i.prototype._cancelAnimations = function() {
    this._animations.forEach(function(s) {
      s.cancel();
    }), this._animations.clear();
  }, i.prototype._handlePointerEnd = function(s, r) {
    if (!this._dragging) return;
    s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation();
    const c = this._dragging, f = this._startIndex;
    r ? this._applyPointer(s.clientY) : this._placeAt(f, !0);
    const g = Array.from(this.dom.children).indexOf(c);
    this._endDrag(), r && g !== f && q(this.dom, "ashlar-sortable:reordered", {
      item: c,
      oldIndex: f,
      newIndex: g
    });
  }, i.prototype._endDrag = function() {
    const s = this._dragging, r = this._handle;
    this._raf && (cancelAnimationFrame(this._raf), this._raf = 0), r.removeEventListener("pointermove", this._onPointerMove), r.removeEventListener("pointerup", this._onPointerUp), r.removeEventListener("pointercancel", this._onPointerCancel), r.hasPointerCapture(this._pointerId) && r.releasePointerCapture(this._pointerId), s.classList.remove("ashlar-sortable--dragging"), s.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), this._dragging = null, this._handle = null, this._rects = null, this._lastEvent = null;
  };
  function l(s) {
    const r = s[e];
    if (!r) return;
    const c = s.getAttribute(t) !== "disabled";
    c !== r.isEnabled && (r.isEnabled = c, q(s, c ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: s }));
  }
  V(t, e, i, "ashlar-sortable", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: l, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function d(r) {
    if (r[e]) return r[e];
    if (r[e] = this, this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return j("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const f of [this.available, this.selected])
      for (const g of f.children)
        this._initial.push(g);
    this.sync();
    const c = this;
    return this._formReset = ge(r, function() {
      c.sync();
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] === this && (this._onChange && this.dom.removeEventListener("change", this._onChange), this._formReset && this._formReset.dispose(), delete this.dom[e]);
  }, d.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, d.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, d.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let f = 0; f < r.length; f++)
      this._initial.includes(r[f]) || this._initial.push(r[f]);
    let c = 0;
    for (let f = 0; f < this._initial.length; f++) {
      const g = this._initial[f];
      if (!g.isConnected) continue;
      const u = g.querySelector('input[type="checkbox"]');
      if (!u) continue;
      let p;
      u.checked ? this.max === null || c < this.max ? (p = this.selected, c++) : (u.checked = !1, p = this.available) : p = this.available, p.appendChild(g);
    }
  }, d.prototype._onChange = function(r) {
    const c = r.target.closest('input[type="checkbox"]');
    if (!c) return;
    const f = c.closest("li");
    if (!f) return;
    const g = f.parentElement;
    if (g !== this.available && g !== this.selected) return;
    if (!this.isEnabled) {
      c.checked = !c.checked;
      return;
    }
    const u = c.checked ? this.selected : this.available;
    if (g === u) return;
    if (u === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      c.checked = !c.checked, q(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: f,
        checkbox: c,
        count: this.selected.children.length
      });
      return;
    }
    const p = { item: f, from: g, to: u, checkbox: c };
    if (Y(this.dom, "ashlar-picklist:before-move", p).defaultPrevented) {
      c.checked = !c.checked;
      return;
    }
    const b = document.activeElement === c;
    u.appendChild(f), b && c.focus(), q(this.dom, "ashlar-picklist:move", p);
  };
  function i(r) {
    const c = r.getAttribute(a);
    if (c === null || c === "") return null;
    const f = parseInt(c, 10);
    return isNaN(f) || f < 0 ? null : f;
  }
  function l(r) {
    const c = r[e];
    if (!c) return;
    const f = r.getAttribute(t) !== "disabled";
    f !== c.isEnabled && (c.isEnabled = f, q(r, f ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function s(r) {
    const c = r[e];
    c && (c.max = i(r));
  }
  V(t, e, d, "ashlar-picklist", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(f, g, u) {
    return f.getAttribute(g) || u;
  }
  function i(f, g, u) {
    const p = parseFloat(f.getAttribute(g));
    return isNaN(p) || p <= 0 ? u : p;
  }
  function l(f) {
    const g = document.createElement("span");
    return g.setAttribute(a, ""), g.setAttribute("role", "alert"), g.textContent = f, g;
  }
  const s = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: d, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (f, g) => f.getAttribute(g) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = et(s);
  function c(f) {
    this.dom = f, tt(this, f, r), this.revertTimer = null, this._submitted = !1, this.idleEl = f.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = f.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : f.textContent.trim();
    const g = this;
    return this._onClick = function(u) {
      if (!Ut(u))
        if (!g.confirming)
          u.preventDefault(), u.stopImmediatePropagation(), g._enterConfirm();
        else {
          if (g._submitted) return;
          g._submitted = !0, g._reset();
        }
    }, f.addEventListener("click", this._onClick), this;
  }
  c.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const f = this.activeEl ? this.activeEl.textContent.trim() : "";
      f && (this.dom.setAttribute("aria-label", f), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const f = this.dom.querySelector("svg.ashlar-icon use");
      f && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = f.getAttribute("href"), f.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(l(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, c.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const f = this, g = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      f._reset();
    }, g);
  }, c.prototype._reset = function() {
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
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, V(t, e, c, "ashlar-confirm", {
    attributes: s
  });
})();
function kr(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function ke(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function Rs(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
}
function Cr(t, e) {
  return t < e;
}
function Lr(t, e) {
  return t > e;
}
function qs(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const o = /\[(\d+)\]/g;
    for (let d = 0; d < t.length; d++) {
      const i = t[d];
      if (typeof i != "string") continue;
      o.lastIndex = 0;
      let l;
      for (; (l = o.exec(i)) !== null; ) {
        const s = parseInt(l[1], 10);
        s > n && (n = s);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
}
function Ds(t) {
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
function Os(t) {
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
function Ms(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", o = t.indexOf(a);
  return o === -1 ? t : t.slice(0, o) + "[" + n + "]" + t.slice(o + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", o = "data-ashlar-repeater-add", d = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: f, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: f, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, s = et(l), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function c(g) {
    this.dom = g, tt(this, g, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const u = this;
    return this._onClick = function(p) {
      if (Ut(p)) return;
      const b = p.target.closest("[" + o + "]");
      if (b && u._ownsElement(b)) {
        if (b.disabled) return;
        p.preventDefault(), u.add(null, { focus: !0 });
        return;
      }
      const m = p.target.closest("[" + i + "]");
      if (m && u._ownsElement(m)) {
        if (m.disabled) return;
        p.preventDefault();
        const h = u._resolveItemFromDescendant(m);
        h && u.remove(h, { focusNeighbor: !0 });
      }
    }, g.addEventListener("click", this._onClick), this._onRequestAdd = function(p) {
      if (p.target !== u.dom) return;
      const b = p.detail || {};
      u.add(b.values !== void 0 ? b.values : null, {
        focus: !!b.focus
      });
    }, this._onRequestRemove = function(p) {
      if (p.target !== u.dom || !p.detail) return;
      const b = p.detail.item !== void 0 ? p.detail.item : p.detail.index;
      b != null && u.remove(b, { focusNeighbor: !!p.detail.focusNeighbor });
    }, g.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), g.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(p) {
      p.target === u.listEl && (u.reindex && u._reindexItems(), u._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(p) {
      if (p.target === u.dom) {
        u._handleFill(p.detail);
        return;
      }
      u._form && p.target === u._form && !u.dom.hasAttribute("data-ashlar-fillable") && u._handleFill(p.detail);
    }, g.addEventListener("ashlar-fill", this._onFill), this._form = g.closest("form"), this._form && this._form !== g && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
  }
  Object.defineProperty(c.prototype, "items", {
    get: function() {
      return this._getItems();
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(c.prototype, "count", {
    get: function() {
      return this._getItems().length;
    },
    enumerable: !0,
    configurable: !0
  }), c.prototype._ownsElement = function(g) {
    return !!g && g.closest("[" + t + "]") === this.dom;
  }, c.prototype._getBounds = function() {
    return Rs(this._minRaw, this._maxRaw);
  }, c.prototype._resolveList = function() {
    const g = this.dom.querySelectorAll("[" + n + "]");
    for (let u = 0; u < g.length; u++)
      if (this._ownsElement(g[u])) return g[u];
    return this.dom;
  }, c.prototype._getItems = function() {
    const g = this.listEl.children, u = [], p = this.listEl === this.dom;
    for (let b = 0; b < g.length; b++) {
      const m = g[b];
      m.tagName !== "TEMPLATE" && (p && !m.hasAttribute(a) || u.push(m));
    }
    return u;
  }, c.prototype._resolveItemFromDescendant = function(g) {
    let u = g;
    for (; u && u.parentElement !== this.listEl; )
      u = u.parentElement;
    return !u || u.parentElement !== this.listEl || u.tagName === "TEMPLATE" || this.listEl === this.dom && !u.hasAttribute(a) ? null : u;
  }, c.prototype._detectInitialNextIndex = function() {
    const g = this._getItems(), u = [];
    for (let p = 0; p < g.length; p++) {
      const b = g[p];
      b.hasAttribute(a) || b.setAttribute(a, "");
      const m = b.querySelectorAll("[name]");
      for (let h = 0; h < m.length; h++) {
        const _ = m[h].getAttribute("name");
        _ && u.push(_);
      }
      this._itemIndices.set(b, p);
    }
    return qs(u, g.length);
  }, c.prototype._cloneRow = function() {
    const g = this.templateName;
    if (g) {
      const p = this.dom.querySelectorAll('template[data-ashlar-template="' + g + '"]');
      for (let b = 0; b < p.length; b++)
        if (this._ownsElement(p[b]))
          return p[b].content.cloneNode(!0);
      return lt(this.dom, g, "ashlar-repeater");
    }
    const u = this.dom.querySelectorAll("template");
    for (let p = 0; p < u.length; p++)
      if (this._ownsElement(u[p]))
        return u[p].content.cloneNode(!0);
    return Ke() && j("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, c.prototype._applyTokens = function(g, u) {
    const p = Array.from(g.querySelectorAll("*"));
    p.unshift(g);
    for (let b = 0; b < p.length; b++) {
      const m = p[b], h = m.attributes;
      let _ = null;
      for (let A = 0; A < h.length; A++) {
        const T = h[A];
        kr(T.value) && (_ || (_ = /* @__PURE__ */ new Map()), _.set(T.name, T.value), m.setAttribute(T.name, ke(T.value, u)));
      }
      _ && this._attrTemplates.set(m, _), m.id && (!_ || !_.has("id")) && document.getElementById(m.id) && m.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const b = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      for (; b.nextNode(); ) {
        const m = b.currentNode;
        kr(m.textContent) && (this._textTemplates.set(m, m.textContent), m.textContent = ke(m.textContent, u));
      }
    }
    this._itemIndices.set(g, u);
  }, c.prototype._populateRow = function(g, u) {
    if (u == null) return;
    const p = g.querySelectorAll("input, textarea, select");
    if (typeof u != "object") {
      for (let b = 0; b < p.length; b++) {
        const m = p[b];
        if (!(m.type === "hidden" || m.type === "button" || m.type === "submit" || m.type === "file")) {
          m.type === "checkbox" ? m.checked = Re(u) : m.value = String(u);
          break;
        }
      }
      return;
    }
    for (let b = 0; b < p.length; b++) {
      const m = p[b];
      if (m.type === "button" || m.type === "submit" || m.type === "file") continue;
      const h = m.getAttribute("data-ashlar-fill-as");
      let _ = null;
      if (h && h in u)
        _ = h;
      else if (m.name && m.name in u)
        _ = m.name;
      else if (m.name) {
        const T = Os(m.name);
        T && T in u && (_ = T);
      }
      if (_ === null) continue;
      const A = u[_];
      if (m.type === "checkbox")
        Array.isArray(A) ? m.checked = A.indexOf(m.value) !== -1 : m.checked = Re(A);
      else if (m.type === "radio")
        m.checked = m.value === String(A);
      else if (m.type === "select-multiple" && Array.isArray(A))
        for (let T = 0; T < m.options.length; T++)
          m.options[T].selected = A.indexOf(m.options[T].value) !== -1;
      else
        m.value = A == null ? "" : String(A), m.tagName === "SELECT" && A != null && m.setAttribute("data-ashlar-value", String(A));
    }
    dt(g, u);
  }, c.prototype._reindexItems = function() {
    const g = this._getItems();
    for (let u = 0; u < g.length; u++) {
      const p = g[u], b = this._itemIndices.has(p) ? this._itemIndices.get(p) : u, m = Array.from(p.querySelectorAll("*"));
      m.unshift(p);
      for (let h = 0; h < m.length; h++) {
        const _ = m[h], A = this._attrTemplates.get(_);
        if (A)
          A.forEach(function(T, x) {
            _.setAttribute(x, ke(T, u));
          });
        else if (b !== u) {
          const T = _.getAttribute("name");
          T && T.indexOf("[" + b + "]") !== -1 && _.setAttribute("name", Ms(T, b, u));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const h = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        for (; h.nextNode(); ) {
          const _ = h.currentNode, A = this._textTemplates.get(_);
          A !== void 0 && (_.textContent = ke(A, u));
        }
      }
      this._itemIndices.set(p, u);
    }
    this._nextIndex = g.length, q(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: g.length
    });
  }, c.prototype._getAddTriggers = function() {
    const g = [], u = this.dom.querySelectorAll("[" + o + "]");
    for (let p = 0; p < u.length; p++)
      this._ownsElement(u[p]) && g.push(u[p]);
    if (this.dom.id) {
      const p = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, b = document.querySelectorAll("[" + d + '="' + p + '"]');
      for (let m = 0; m < b.length; m++)
        g.push(b[m]);
    }
    return g;
  }, c.prototype._snapshotTrigger = function(g) {
    this._triggerSnapshots.has(g) || this._triggerSnapshots.set(g, {
      disabled: g.disabled,
      ariaDisabled: g.getAttribute("aria-disabled")
    });
  }, c.prototype._restoreTrigger = function(g) {
    const u = this._triggerSnapshots.get(g);
    u && (g.disabled = u.disabled, u.ariaDisabled !== null ? g.setAttribute("aria-disabled", u.ariaDisabled) : g.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(g));
  }, c.prototype._syncControls = function() {
    const g = this._getBounds(), u = this._getItems(), p = u.length, b = Cr(p, g.max), m = Lr(p, g.min), h = this._getAddTriggers();
    for (let _ = 0; _ < h.length; _++) {
      const A = h[_];
      this._snapshotTrigger(A), A.disabled = !b, b ? A.removeAttribute("aria-disabled") : A.setAttribute("aria-disabled", "true");
    }
    for (let _ = 0; _ < u.length; _++) {
      const A = u[_].querySelectorAll("[" + i + "]");
      for (let T = 0; T < A.length; T++) {
        const x = A[T];
        this._ownsElement(x) && (this._snapshotTrigger(x), x.disabled = !m, m ? x.removeAttribute("aria-disabled") : x.setAttribute("aria-disabled", "true"));
      }
    }
  }, c.prototype._ensureMin = function() {
    const g = this._getBounds();
    let u = g.min;
    for (; this._getItems().length < g.min && u-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, c.prototype._handleFill = function(g) {
    if (g == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const u = this.templateName;
    if (!u || !(u in g)) return;
    const p = Ds(g[u]);
    if (p === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const b = this._getBounds(), m = Math.min(p.length, b.max);
    for (let h = 0; h < m; h++)
      this.add(p[h], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, c.prototype._focusFirstControl = function(g) {
    if (!g) return;
    const u = g.querySelector(r);
    u && typeof u.focus == "function" && u.focus();
  }, c.prototype._focusAfterRemove = function(g) {
    const u = this._getItems();
    if (u.length > 0) {
      const b = u[Math.min(g, u.length - 1)], m = b.querySelector(r) || b.querySelector("[" + i + "]:not(:disabled)");
      if (m && typeof m.focus == "function") {
        m.focus();
        return;
      }
    }
    const p = this._getAddTriggers();
    for (let b = 0; b < p.length; b++)
      if (!p[b].disabled && typeof p[b].focus == "function") {
        p[b].focus();
        return;
      }
  }, c.prototype.add = function(g, u) {
    if (this._destroyed) return null;
    const p = u || {}, b = this._getBounds(), m = this._getItems().length;
    if (!Cr(m, b.max))
      return q(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: b.max,
        count: m
      }), null;
    const h = this.reindex ? m : this._nextIndex;
    if (!p._silent && Y(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: h,
      count: m
    }).defaultPrevented)
      return null;
    const _ = this._cloneRow();
    if (!_) return null;
    const A = _.firstElementChild;
    return A ? (A.hasAttribute(a) || A.setAttribute(a, ""), this._applyTokens(A, h), this._populateRow(A, g), this.listEl.appendChild(A), this._nextIndex = Math.max(this._nextIndex + 1, h + 1), this._syncControls(), p.focus && this._focusFirstControl(A), p._silent || q(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: A,
      index: h,
      count: this._getItems().length
    }), A) : null;
  }, c.prototype.remove = function(g, u) {
    if (this._destroyed) return !1;
    const p = u || {}, b = this._getBounds(), m = this._getItems();
    let h = null, _ = -1;
    if (typeof g == "number" ? (_ = g, h = m[_] || null) : (h = g, _ = m.indexOf(h)), !h || _ === -1) return !1;
    if (!p.force && !Lr(m.length, b.min))
      return q(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: b.min,
        count: m.length
      }), !1;
    const A = this._itemIndices.has(h) ? this._itemIndices.get(h) : _;
    if (!p._silent && Y(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: h,
      index: A,
      count: m.length
    }).defaultPrevented)
      return !1;
    const T = !!(document.activeElement && h.contains(document.activeElement));
    return h.parentNode && h.parentNode.removeChild(h), this.reindex && !p._skipReindex && this._reindexItems(), this._syncControls(), p.focusNeighbor && T && this._focusAfterRemove(_), p._silent || q(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: h,
      index: A,
      count: this._getItems().length
    }), !0;
  }, c.prototype.clear = function(g) {
    if (this._destroyed) return;
    const u = g || {}, p = this._getItems();
    for (let b = p.length - 1; b >= 0 && this.remove(p[b], {
      force: !!u.force,
      _silent: !!u._silent,
      _skipReindex: !0
    }); b--)
      ;
    this.reindex && !u._silent && this._reindexItems(), this._syncControls();
  }, c.prototype.destroy = function() {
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
    if (Ut(g)) return;
    const u = g.target.closest("[" + d + "]");
    if (!u || u.disabled) return;
    const p = u.getAttribute(d);
    if (!p) return;
    const b = document.getElementById(p);
    b && (g.preventDefault(), q(b, "ashlar-repeater:request-add", { focus: !0 }));
  }), V(t, e, c, "ashlar-repeater", {
    attributes: l
  });
})();
function Ns(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Fs(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Ps(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function xr(t, e = {}) {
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
function un(t, e = {}, n = "") {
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
function Bs(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), o = (n || "").toLowerCase().trim(), d = [];
  for (const [i, l] of Object.entries(t)) {
    const s = i.toLowerCase().trim();
    !a.has(i) && !a.has(s) && (!o || s !== o) && d.push([i, l]);
  }
  return d;
}
function Us(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let o = t;
    for (let l = 0; l < a.length; l++) {
      if (o == null || typeof o != "object") {
        o = void 0;
        break;
      }
      o = o[a[l]];
    }
    if (o && typeof o == "object" && o[e] !== void 0 && o[e] !== null)
      return String(o[e]);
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
    "data-ashlar-translations-default": { prop: "defaultLang", read: Z, type: "string", fallback: "", description: "Default primary language code (e.g. en)" },
    "data-ashlar-translations-placeholder": { prop: "placeholderLabel", read: Z, type: "string", fallback: "{lang} translation", description: "Placeholder label pattern for cloned translation inputs" },
    "data-ashlar-translations-remove-label": { prop: "removeLabel", read: Z, type: "string", fallback: "Remove {lang}", description: "Accessible label template for translation removal buttons" },
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: zn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = et(n);
  function o(d) {
    this.dom = d, tt(this, d, a), this.dict = Un(d, "data-ashlar-translations-dict"), this.locale = nt(d), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = d.querySelector("[data-ashlar-translations-active]"), this.menuEl = d.querySelector("[data-ashlar-translations-menu]") || d.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = xr(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(l) {
      if (Ut(l)) return;
      const s = l.target.closest("button[data-ashlar-translations-lang]");
      if (!s || !i.menuEl.contains(s)) return;
      l.preventDefault(), l.stopPropagation();
      const r = s.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(l) {
      if (Ut(l)) return;
      const s = l.target.closest("button");
      if (!s || !i.badgesEl.contains(s)) return;
      const r = s.closest("[data-ashlar-translations-lang]"), c = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      c && (l.preventDefault(), l.stopPropagation(), i.removeLanguage(c));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(l) {
      l.detail && l.detail.lang && i.addLanguage(l.detail.lang, l.detail.values);
    }, this._onRequestRemove = function(l) {
      l.detail && l.detail.lang && i.removeLanguage(l.detail.lang);
    }, d.addEventListener("ashlar-translations:request-add", this._onRequestAdd), d.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(l) {
      if (l.target !== i.dom || (i._clearLanguages(), !l.detail)) return;
      const s = xr(l.detail.trans);
      for (const r of Object.keys(s))
        i.addLanguage(r, s[r]);
    }, d.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  o.prototype._applyDefaultLangToWrapper = function(d) {
    if (!this.defaultLang || !d) return;
    const i = d.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const l of i)
      l.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(l);
  }, o.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const d = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of d)
      this._applyDefaultLangToWrapper(i);
  }, o.prototype._cloneForWrapper = function(d, i, l) {
    if (!d || !i || d.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const s = d.getAttribute("data-ashlar-translatable"), r = d.getAttribute("data-ashlar-translations-prefix") || "", c = d.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || d.querySelector("input, textarea, select");
    if (!c) return;
    const f = un(i, this.locales, this.locale), g = this.dict && this.dict.placeholder || this.placeholderLabel, u = Fs(g, f), p = c.cloneNode(c.tagName === "SELECT");
    p.name = Ns(s, i, r), p.value = l ? Us(l, s, r) : "", p.removeAttribute("id"), "placeholder" in p && (p.placeholder = u), p.setAttribute("aria-label", u), p.setAttribute("data-ashlar-translatable-lang", i);
    const b = d.querySelectorAll("[data-ashlar-translatable-lang]"), m = b.length > 0 ? b[b.length - 1] : c;
    m.parentNode.insertBefore(p, m.nextSibling), this._clonedFields.add(p);
  }, o.prototype._syncWrapper = function(d) {
    if (d) {
      this._applyDefaultLangToWrapper(d);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(d, i, null);
    }
  }, o.prototype._onSubtreeChange = function(d) {
    if (!(!d || !d.addedNodes || !d.addedNodes.length))
      for (let i = 0; i < d.addedNodes.length; i++) {
        const l = d.addedNodes[i];
        if (l.nodeType === 1 && (l.matches && l.matches("[data-ashlar-translatable]") && this._syncWrapper(l), l.querySelectorAll)) {
          const s = l.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < s.length; r++)
            this._syncWrapper(s[r]);
        }
      }
  }, o.prototype._detectExisting = function() {
    const d = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of d) {
      const l = i.getAttribute("data-ashlar-translatable-lang");
      l && l !== this.defaultLang && this.activeLanguages.add(l);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, o.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const d = Bs(this.locales, this.activeLanguages, this.defaultLang);
    for (let l = 0; l < d.length; l++) {
      const [s, r] = d[l], c = lt(this.dom, "ashlar-translations-menu-item") || qe("ashlar-translations-menu-item", "ashlar-translations");
      if (!c) return;
      const f = c.querySelector("[data-ashlar-translations-lang]");
      f && (f.setAttribute("data-ashlar-translations-lang", s), f.textContent = r, this.menuEl.appendChild(c));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = d.length === 0);
  }, o.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const d = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(l) {
      const s = lt(d.dom, "ashlar-translations-badge") || qe("ashlar-translations-badge", "ashlar-translations");
      if (!s) return;
      const r = s.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", l);
      const c = un(l, d.locales, d.locale), f = r.querySelector("span");
      f && (f.textContent = c);
      const g = r.querySelector("button");
      g && g.setAttribute("aria-label", Ps(i, c)), d.badgesEl.appendChild(s);
    });
  }, o.prototype._removeLanguageFields = function(d) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + d + '"]');
    for (const l of i)
      this._clonedFields.delete(l), l.parentNode.removeChild(l);
    this.activeLanguages.delete(d);
  }, o.prototype._clearLanguages = function() {
    for (const d of Array.from(this.activeLanguages))
      this._removeLanguageFields(d);
    this._updateDropdown(), this._updateBadges();
  }, o.prototype.addLanguage = function(d, i) {
    if (!d || d === this.defaultLang || this.activeLanguages.has(d)) return;
    const l = un(d, this.locales, this.locale);
    if (Y(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: d,
      langName: l
    }).defaultPrevented) return;
    this.activeLanguages.add(d), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const c of r)
      this._cloneForWrapper(c, d, i);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: d,
      langName: l
    });
  }, o.prototype.sync = function() {
    const d = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of d)
      this._syncWrapper(i);
  }, o.prototype.removeLanguage = function(d) {
    !d || d === this.defaultLang || !this.activeLanguages.has(d) || Y(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: d
    }).defaultPrevented || (this._removeLanguageFields(d), this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: d
    }));
  }, o.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, o.prototype.hasLanguage = function(d) {
    return this.activeLanguages.has(d);
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const d = this.dom.querySelector("[data-ashlar-translations-add]");
    d && this._triggerHiddenSnapshots.has(d) && (d.hidden = this._triggerHiddenSnapshots.get(d), this._triggerHiddenSnapshots.delete(d)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, V(t, e, o, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(d, i) {
      d[e] && d[e]._onSubtreeChange(i);
    }
  });
})();
const Hs = "ashlar-autosave:", zs = 1e3;
function Ws(t, e) {
  return e ? Hs + (t || "") + ":" + e : null;
}
function Ks(t, e = zs) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", o = '[data-ashlar-autosave-exclude], input[type="password"]';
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
  function l(s) {
    const c = s.getAttribute(t) || s.id, f = Ws(window.location.pathname, c);
    if (!f) {
      j("ashlar-autosave: form needs an id or data-ashlar-autosave value", s);
      return;
    }
    this.dom = s, this.key = f;
    let g = null;
    function u() {
      const h = Nn(s, { exclude: o });
      try {
        localStorage.setItem(f, JSON.stringify(h));
      } catch {
        return;
      }
      q(s, "ashlar-autosave:saved", { target: s, data: h });
    }
    function p() {
      let h;
      try {
        h = localStorage.getItem(f);
      } catch {
        return;
      }
      if (!h) return;
      let _;
      try {
        _ = JSON.parse(h);
      } catch {
        return;
      }
      if (Y(s, "ashlar-autosave:before-restore", { target: s, data: _ }).defaultPrevented) return;
      const T = Fn(s, _);
      for (let x = 0; x < T.length; x++)
        T[x].dispatchEvent(new Event("input", { bubbles: !0 })), T[x].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(s, "ashlar-autosave:restored", { target: s, data: _ });
    }
    function b() {
      try {
        localStorage.removeItem(f);
      } catch {
        return;
      }
      q(s, "ashlar-autosave:cleared", { target: s });
    }
    this._onFocusout = function(h) {
      const _ = h.target;
      i(_) && _.name && !_.matches(o) && u();
    }, this._onChange = function(h) {
      const _ = h.target;
      i(_) && _.name && !_.matches(o) && u();
    }, this._onSubmit = function() {
      b();
    }, this._onReset = function() {
      b();
    }, this._onClearClick = function(h) {
      h.target.closest("[" + n + "]") && b();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const m = Ks(s.getAttribute(a));
    return m > 0 && (this._onInput = function(h) {
      const _ = h.target;
      !i(_) || !_.name || _.matches(o) || (g !== null && clearTimeout(g), g = setTimeout(u, m));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return g;
    }, p(), this;
  }
  l.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("focusout", this._onFocusout), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("submit", this._onSubmit), this.dom.removeEventListener("reset", this._onReset), this.dom.removeEventListener("click", this._onClearClick), this._onInput) {
        this.dom.removeEventListener("input", this._onInput);
        const s = this._getInputTimer();
        s !== null && clearTimeout(s);
      }
      delete this.dom[e];
    }
  }, V(t, e, l, "ashlar-autosave", {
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
  }, o = {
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
  const l = {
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
  let c = 0;
  function f(y) {
    return !!(l[y] || s[y] || r[y] || y === "link");
  }
  function g(y) {
    if (y[e]) return y[e];
    y[e] = this, this.dom = y;
    const v = this;
    if (this._textarea = y.querySelector("textarea"), !this._textarea)
      return j("[ashlar-editor] No <textarea> found inside", y), this;
    const S = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), S && this._surface.setAttribute("data-ashlar-placeholder", S);
    const L = this._textarea.id;
    if (L) {
      const N = y.querySelector('label[for="' + L + '"]');
      N && (N.id || (N.id = L + "-label"), this._surface.setAttribute("aria-labelledby", N.id));
    }
    this._surface.id = L ? L + "-surface" : "ashlar-editor-surface-" + ++c;
    const I = this._textarea.value.trim();
    I && this._setSurfaceHTML(I) && this._syncToTextarea();
    const M = y.querySelector('[role="toolbar"]');
    if (M && M.nextSibling ? y.insertBefore(this._surface, M.nextSibling) : y.appendChild(this._surface), M) {
      M.setAttribute("aria-controls", this._surface.id);
      const N = M.querySelectorAll("[data-ashlar-editor-action]");
      for (let k = 0; k < N.length; k++) {
        const E = N[k].getAttribute("data-ashlar-editor-action");
        f(E) && N[k].setAttribute("aria-pressed", "false");
      }
    }
    return this._onInput = function() {
      v._syncToTextarea(), q(v.dom, "ashlar-editor:changed", {
        html: v._textarea.value,
        target: v.dom
      });
    }, this._onMousedownToolbar = function(N) {
      N.target.closest("[data-ashlar-editor-action]") && N.preventDefault();
    }, this._onClickToolbar = function(N) {
      const k = N.target.closest("[data-ashlar-editor-action]");
      if (!k) return;
      const E = k.getAttribute("data-ashlar-editor-action");
      v._execAction(E);
    }, this._onPaste = function(N) {
      N.preventDefault();
      const k = b(N.clipboardData);
      k && v._execEditCommand("insertHTML", k);
    }, this._onDragOver = function(N) {
      const k = N.dataTransfer;
      !k || !k.types.includes("text/html") && !k.types.includes("text/plain") || (N.preventDefault(), k.dropEffect = "copy");
    }, this._onDrop = function(N) {
      m(v, N);
    }, this._onKeydown = function(N) {
      T(v, N);
    }, this._listeningSelection = !1, this._rafSelection = null, this._onSelectionChange = function() {
      v._rafSelection || (v._rafSelection = requestAnimationFrame(function() {
        v._rafSelection = null, document.contains(v._surface) && v._updateActiveStates();
      }));
    }, this._attachSelection = function() {
      v._listeningSelection || (v._listeningSelection = !0, document.addEventListener("selectionchange", v._onSelectionChange));
    }, this._detachSelection = function() {
      v._listeningSelection && (v._listeningSelection = !1, document.removeEventListener("selectionchange", v._onSelectionChange)), v._rafSelection && (cancelAnimationFrame(v._rafSelection), v._rafSelection = null);
    }, this._onFocus = function() {
      v._attachSelection(), v._updateActiveStates(), q(v.dom, "ashlar-editor:focus", { target: v.dom });
    }, this._onBlur = function() {
      v._detachSelection(), v._syncToTextarea(), q(v.dom, "ashlar-editor:blur", { target: v.dom });
    }, this._onTextareaInput = function() {
      const N = v._surface.innerHTML;
      v._setSurfaceHTML(v._textarea.value) && v._syncToTextarea(), v._surface.innerHTML !== N && q(v.dom, "ashlar-editor:changed", {
        html: v._surface.innerHTML,
        target: v.dom
      });
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("dragover", this._onDragOver), this._surface.addEventListener("drop", this._onDrop), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), M && (M.addEventListener("mousedown", this._onMousedownToolbar), M.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(N) {
      const k = N.detail && N.detail.html;
      k !== void 0 && (v._setSurfaceHTML(k), v._syncToTextarea(), q(v.dom, "ashlar-editor:changed", {
        html: v._textarea.value,
        target: v.dom
      }));
    }, y.addEventListener("ashlar-editor:set-content", this._onSetContent), this._formReset = ge(this._textarea, function() {
      v._setSurfaceHTML(v._textarea.value) && v._syncToTextarea(), q(y, "ashlar-editor:changed", {
        html: v._surface.innerHTML,
        target: y
      });
    }), this;
  }
  g.prototype._setSurfaceHTML = function(y) {
    const v = [], S = { mutated: !1 }, L = _(y == null ? "" : String(y), v, S);
    return this._surface.innerHTML !== L && (this._surface.innerHTML = L), v.length && kt(this.dom) && j("[ashlar-editor] Sanitizer removed: " + v.join(", "), this.dom), v.length > 0 || S.mutated;
  }, g.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, g.prototype._execEditCommand = function(y, v = null) {
    const S = this._surface, L = S.innerHTML;
    let I = !1;
    const M = () => {
      I = !0;
    };
    S.addEventListener("input", M, !0);
    try {
      document.execCommand(y, !1, v);
    } finally {
      S.removeEventListener("input", M, !0);
    }
    !I && S.innerHTML !== L && this._onInput();
  }, g.prototype._execAction = function(y) {
    if (!(!y || Y(this.dom, "ashlar-editor:before-change", {
      action: y,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), l[y])
        this._execEditCommand(l[y]);
      else if (s[y]) {
        const S = s[y], L = u(this._surface);
        L && L.toLowerCase() === S ? this._execEditCommand("formatBlock", "<p>") : this._execEditCommand("formatBlock", "<" + S + ">");
      } else r[y] ? this._execEditCommand(r[y]) : y === "link" ? x(this) : y === "unlink" ? this._execEditCommand("unlink") : y === "clear" && (this._execEditCommand("removeFormat"), this._execEditCommand("formatBlock", "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, g.prototype._updateActiveStates = function() {
    const y = this.dom.querySelector('[role="toolbar"]');
    if (!y) return;
    const v = window.getSelection();
    if (!v || v.rangeCount === 0) return;
    const S = v.anchorNode;
    if (!S || !this._surface.contains(S)) return;
    const L = y.querySelectorAll("[data-ashlar-editor-action]");
    for (let I = 0; I < L.length; I++) {
      const M = L[I], N = M.getAttribute("data-ashlar-editor-action");
      let k = !1;
      if (l[N])
        try {
          k = document.queryCommandState(l[N]);
        } catch {
        }
      else if (s[N]) {
        const E = u(this._surface);
        k = E && E.toLowerCase() === s[N];
      } else if (r[N])
        try {
          k = document.queryCommandState(r[N]);
        } catch {
        }
      else N === "link" && (k = !!p(v.anchorNode, "A", this._surface));
      if (f(N)) {
        const E = String(k);
        M.getAttribute("aria-pressed") !== E && M.setAttribute("aria-pressed", E);
      }
      k ? M.classList.contains("ashlar-editor-active") || M.classList.add("ashlar-editor-active") : M.classList.contains("ashlar-editor-active") && M.classList.remove("ashlar-editor-active");
    }
  }, g.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, g.prototype.setHTML = function(y) {
    this._surface && (this._setSurfaceHTML(y), this._syncToTextarea(), q(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, g.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("dragover", this._onDragOver), this._surface.removeEventListener("drop", this._onDrop), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const y = this.dom.querySelector('[role="toolbar"]');
    if (y && (y.removeEventListener("mousedown", this._onMousedownToolbar), y.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent), this._formReset && this._formReset.dispose(), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const v = this.dom.querySelector(".ashlar-editor__link-popover");
      v && v.remove();
    }
    delete this.dom[e];
  };
  function u(y) {
    const v = window.getSelection();
    if (!v || v.rangeCount === 0) return null;
    let S = v.anchorNode;
    if (!S) return null;
    for (; S && S !== y; ) {
      if (S.nodeType === 1) {
        const L = S.tagName;
        if (L === "H2" || L === "H3" || L === "H4" || L === "BLOCKQUOTE" || L === "PRE" || L === "P")
          return L;
      }
      S = S.parentNode;
    }
    return null;
  }
  function p(y, v, S) {
    for (; y && y !== S; ) {
      if (y.nodeType === 1 && y.tagName === v)
        return y;
      y = y.parentNode;
    }
    return null;
  }
  function b(y) {
    if (!y) return "";
    const v = y.getData("text/html");
    if (v) return _(v);
    const S = y.getData("text/plain");
    if (!S) return "";
    const L = S.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    return _("<p>" + L + "</p>");
  }
  function m(y, v) {
    var k, E;
    if (v.defaultPrevented) return;
    v.preventDefault();
    const S = b(v.dataTransfer);
    if (!S) return;
    const L = y._surface, I = (k = document.caretPositionFromPoint) == null ? void 0 : k.call(document, v.clientX, v.clientY);
    let M = document.createRange();
    I ? M.setStart(I.offsetNode, I.offset) : M = ((E = document.caretRangeFromPoint) == null ? void 0 : E.call(document, v.clientX, v.clientY)) || M, L.contains(M.startContainer) || (M.selectNodeContents(L), M.collapse(!1)), L.focus({ preventScroll: !0 });
    const N = document.getSelection();
    N.removeAllRanges(), N.addRange(M), y._execEditCommand("insertHTML", S);
  }
  function h(y, v) {
    y && y.indexOf(v) === -1 && y.push(v);
  }
  function _(y, v, S) {
    const L = document.createElement("template");
    return L.innerHTML = y, A(L.content, v, S), L.innerHTML;
  }
  function A(y, v, S) {
    const L = Array.from(y.childNodes);
    for (let I = 0; I < L.length; I++) {
      const M = L[I];
      if (M.nodeType === 3) continue;
      if (M.nodeType !== 1) {
        S && (S.mutated = !0), y.removeChild(M);
        continue;
      }
      const N = M.tagName, k = N.toLowerCase();
      if (M.namespaceURI !== "http://www.w3.org/1999/xhtml" || o[N]) {
        h(v, k), S && (S.mutated = !0), y.removeChild(M);
        continue;
      }
      if (a[N]) {
        const E = Array.from(M.attributes);
        for (let w = 0; w < E.length; w++) {
          const C = E[w].name;
          if (N === "A" && C === "href") {
            const R = M.getAttribute("href") || "";
            if (!i(R))
              h(v, "a[href]"), S && (S.mutated = !0), M.removeAttribute("href");
            else {
              const D = R.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
              D !== R && (M.setAttribute("href", D), S && (S.mutated = !0));
            }
          } else {
            if (N === "A" && C === "rel" && M.getAttribute("rel") === "noopener noreferrer")
              continue;
            h(v, k + "[" + C + "]"), S && (S.mutated = !0), M.removeAttribute(C);
          }
        }
        N === "A" && M.getAttribute("rel") !== "noopener noreferrer" && (M.setAttribute("rel", "noopener noreferrer"), S && (S.mutated = !0)), A(M, v, S);
      } else {
        for (A(M, v, S), h(v, k), S && (S.mutated = !0); M.firstChild; )
          y.insertBefore(M.firstChild, M);
        y.removeChild(M);
      }
    }
  }
  function T(y, v) {
    if (!(v.ctrlKey || v.metaKey)) return;
    let S = null;
    switch (v.key.toLowerCase()) {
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
    S && (v.preventDefault(), y._execAction(S));
  }
  function x(y) {
    const v = window.getSelection();
    if (!v || v.rangeCount === 0) return;
    const S = p(v.anchorNode, "A", y._surface), L = v.getRangeAt(0).cloneRange();
    y._closeLinkPopover && y._closeLinkPopover();
    const I = lt(y.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!I) return;
    const M = I.firstElementChild;
    if (!M) return;
    const N = M.querySelector('input[type="url"]'), k = M.querySelector('[data-ashlar-editor-action="confirm-link"]'), E = M.querySelector('[data-ashlar-editor-action="cancel-link"]');
    S && (N.value = S.getAttribute("href") || "");
    const w = y.dom.querySelector('[role="toolbar"]');
    w ? w.after(M) : y.dom.insertBefore(M, y._surface), N.focus();
    function C() {
      const z = window.getSelection();
      z.removeAllRanges(), z.addRange(L);
    }
    function R() {
      document.removeEventListener("mousedown", U), y._closeLinkPopover = null, M.remove();
    }
    function D() {
      const z = N.value.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
      if (R(), C(), y._surface.focus(), !(z && !i(z)))
        if (z)
          if (S)
            S.setAttribute("href", z), S.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea(), q(y.dom, "ashlar-editor:changed", {
              html: y._textarea.value,
              target: y.dom
            });
          else {
            y._execEditCommand("createLink", z);
            const K = window.getSelection();
            if (K && K.anchorNode) {
              const $ = p(K.anchorNode, "A", y._surface);
              $ && ($.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea());
            }
          }
        else S && y._execEditCommand("unlink");
    }
    function F() {
      R(), C(), y._surface.focus();
    }
    function P() {
      R();
    }
    function U(z) {
      const K = y.dom.contains(z.target) && z.target.closest('[data-ashlar-editor-action="link"]');
      !M.contains(z.target) && !K && P();
    }
    y._closeLinkPopover = R, k.addEventListener("click", D), E.addEventListener("click", F), N.addEventListener("keydown", function(z) {
      z.key === "Enter" ? (z.preventDefault(), D()) : z.key === "Escape" && (z.preventDefault(), F());
    }), document.addEventListener("mousedown", U);
  }
  V(t, e, g, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(a) {
    const o = {}, d = a.dataset;
    for (const i in d) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const l = i.slice(10);
      l && (o[l.charAt(0).toLowerCase() + l.slice(1)] = d[i]);
    }
    return o;
  }
  function n(a, o) {
    const d = window.CSS && CSS.escape ? CSS.escape(o) : o, i = document.querySelectorAll('[data-ashlar-fill-id="' + d + '"]');
    if (i.length === 0) return null;
    for (let l = 0; l < i.length; l++) {
      const s = i[l].getAttribute("data-ashlar-fill-form");
      if (s) {
        const r = document.getElementById(s);
        if (r && a.contains(r)) return i[l];
      }
    }
    return i[0];
  }
  document.addEventListener("click", function(a) {
    if (a.ctrlKey || a.metaKey || a.button === 1) return;
    const o = a.target.closest("[data-ashlar-fill-form]");
    if (!o) return;
    const d = o.getAttribute("data-ashlar-fill-form"), i = document.getElementById(d);
    if (!i) return;
    const l = e(o), s = Object.keys(l).length > 0;
    window.Ashlar.ashlarFill(i, s ? l : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const o = a.detail;
    if (!o) return;
    const d = a.target, i = o.id;
    if (i == null) {
      window.Ashlar.ashlarFill(d, null);
      return;
    }
    const l = n(d, i);
    if (!l) return;
    const s = e(l);
    window.Ashlar.ashlarFill(d, s);
  });
})();
function js(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: Z, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = et(n), o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function d(i) {
    if (i[e]) return i[e];
    if (i[e] = this, this.dom = i, this.form = null, this.source = null, i.tagName !== "INPUT")
      return j("[ashlar-slug] Can only be applied to <input>, got:", i.tagName), this;
    const l = i.form;
    if (!l)
      return j("[ashlar-slug] Slug input is not inside a <form>:", i), this;
    tt(this, i, a);
    const s = l.elements[this.sourceName];
    if (!s)
      return j('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', i), this;
    if (typeof s.addEventListener != "function")
      return j('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', i), this;
    const r = this;
    return this.form = l, this.source = s, this._pristine = i.value === "", this._mirroring = !1, this._formReset = ge(i, function() {
      r._pristine = i.value === "";
    }), he(i, o, {
      get: function() {
        return o.get.call(i);
      },
      set: function(c) {
        r._formReset.cancel(), o.set.call(i, c), r._mirroring || (r._pristine = c === "" || c === null || c === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = i.value === "");
    }, s.addEventListener("input", this._onSource), i.addEventListener("input", this._onSlug), this._pristine && s.value.trim() !== "" && this._mirror(), this;
  }
  d.prototype._mirror = function() {
    this._mirroring = !0;
    try {
      this.dom.value = js(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    } finally {
      this._mirroring = !1;
    }
  }, d.prototype.destroy = function() {
    this.dom[e] === this && (this.source && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._formReset.dispose(), delete this.dom.value), this.form = null, this.source = null, delete this.dom[e]);
  }, V(t, e, d, "ashlar-slug", {
    attributes: n
  });
})();
function Vs(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), o = Math.floor((a - n) / 1e3), d = Math.abs(o);
  return d < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : d < 60 ? { value: o, unit: "second", isOlderThanMonth: !1 } : d < 3600 ? { value: Math.round(o / 60), unit: "minute", isOlderThanMonth: !1 } : d < 86400 ? { value: Math.round(o / 3600), unit: "hour", isOlderThanMonth: !1 } : d < 604800 ? { value: Math.round(o / 86400), unit: "day", isOlderThanMonth: !1 } : d < 2592e3 ? { value: Math.round(o / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(o / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function Ce(t, e, n = /* @__PURE__ */ new Date()) {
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
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: v, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: v, description: "BCP 47 language tag override for time formatting" }
  }, a = {}, o = {};
  function d(I) {
    return I.getAttribute("data-ashlar-time-locale") || nt(I);
  }
  function i(I, M) {
    const N = (I || "") + "|" + JSON.stringify(M);
    return a[N] || (a[N] = new Intl.DateTimeFormat(I, M)), a[N];
  }
  function l(I) {
    const M = I || "";
    return o[M] || (o[M] = new Intl.RelativeTimeFormat(I, { numeric: "auto", style: "narrow" })), o[M];
  }
  const s = /* @__PURE__ */ new Set();
  let r = null;
  function c() {
    r || (r = setInterval(g, 6e4));
  }
  function f() {
    r && (clearInterval(r), r = null);
  }
  function g() {
    for (const I of s) {
      if (!document.body.contains(I.dom)) {
        s.delete(I);
        continue;
      }
      _(I);
    }
    s.size === 0 && f();
  }
  function u(I, M) {
    const N = Nt(M), k = (M || "").toLowerCase().split("-")[0], E = i(M, Ce("full", I)), w = E.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (N && w !== k && N.monthsLong) {
      const C = N.monthsLong[I.getMonth()], R = I.getDate(), D = I.getFullYear(), F = String(I.getHours()).padStart(2, "0"), P = String(I.getMinutes()).padStart(2, "0");
      return `${R} ${C} ${D}, ${F}:${P}`;
    }
    return E.format(I);
  }
  function p(I, M) {
    const N = Ce("short", I), k = Nt(M), E = (M || "").toLowerCase().split("-")[0], w = i(M, N), C = w.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && C !== E && k.monthsShort) {
      const R = k.monthsShort[I.getMonth()], D = I.getDate(), F = N.year ? " " + I.getFullYear() : "";
      return `${D} ${R}${F}`;
    }
    return w.format(I);
  }
  function b(I, M) {
    return i(M, Ce("date", I)).format(I);
  }
  function m(I, M) {
    return i(M, Ce("time", I)).format(I);
  }
  function h(I, M) {
    const N = Vs(I);
    return N.isOlderThanMonth ? p(I, M) : l(M).format(N.value, N.unit);
  }
  function _(I) {
    const M = I.dom.getAttribute("datetime");
    if (!M) return;
    const N = st(M);
    if (!N) return;
    const k = I.dom.getAttribute(t) || "short", E = d(I.dom);
    let w;
    switch (k) {
      case "relative":
        w = h(N, E);
        break;
      case "full":
        w = u(N, E);
        break;
      case "date":
        w = b(N, E);
        break;
      case "time":
        w = m(N, E);
        break;
      default:
        w = p(N, E);
        break;
    }
    I._formattedText = w, I.dom.textContent !== w && (I.dom.textContent = w), k !== "full" && (I.dom.title = u(N, E));
  }
  const A = /* @__PURE__ */ new Set();
  let T = !1;
  function x() {
    ee(), !T && (T = !0, document.addEventListener("ashlar-core:locale-change", function() {
      A.forEach(function(I) {
        _(I);
      });
    }));
  }
  function y(I) {
    return this.dom = I, A.add(this), x(), _(this), I.getAttribute(t) === "relative" && (s.add(this), c()), this;
  }
  y.prototype.render = function() {
    _(this);
  }, y.prototype.destroy = function() {
    A.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && f(), delete this.dom[e];
  };
  function v(I) {
    const M = I[e];
    if (!M) return;
    I.getAttribute(t) === "relative" ? (s.add(M), c()) : (s.delete(M), s.size === 0 && f()), _(M);
  }
  function S(I) {
    I.nodeType === 1 && I.hasAttribute && I.hasAttribute(t) && I[e] && _(I[e]);
  }
  function L(I) {
    const M = I[e];
    M && I.textContent !== M._formattedText && _(M);
  }
  V(t, e, y, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: v,
    onSubtreeChange: L,
    onInit: S
  });
})();
function Gs(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: a, direction: o } = e, d = o === "desc", i = t.map((s) => s ? s[a] : void 0), l = $e(i);
  return [...t].sort((s, r) => {
    const c = s ? s[a] : void 0, f = r ? r[a] : void 0, g = Qe(c, f, l, n);
    return d ? -g : g;
  });
}
function hn(t) {
  const e = typeof t == "number" ? t : typeof t == "string" && t.trim() !== "" ? Number(t) : NaN;
  return Number.isFinite(e) ? e : NaN;
}
function $a(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((o) => Array.isArray(e[o]) && e[o].length > 0);
  if (!n.length) return t;
  const a = n.map((o) => {
    const d = Xe(o);
    if (!d) return (l) => Ye(l[o], e[o]);
    const i = hn(e[o][0]);
    return Number.isNaN(i) ? () => !1 : d.bound === "min" ? (l) => hn(l[d.field]) >= i : (l) => hn(l[d.field]) <= i;
  });
  return t.filter((o) => !!o && a.every((d) => d(o)));
}
function $s(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = kn(e);
  return a.length ? t.filter((o) => o ? a.every(
    (d) => n.some((i) => {
      const l = o[i];
      return l != null && pa(String(l), [d]);
    })
  ) : !1) : t;
}
function Qs(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((d) => d && d[e] != null ? parseFloat(d[e]) : NaN).filter((d) => Number.isFinite(d)), o = a.reduce((d, i) => d + i, 0);
  return n === "sum" ? o : n === "avg" && a.length ? o / a.length : 0;
}
function Xs(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const o = t.length;
  let d = t;
  e.filters && (d = $a(d, e.filters)), e.search && (d = $s(d, e.search, n));
  const i = d.length;
  if (e.sort && (d = Gs(d, e.sort, a)), e.offset || e.limit) {
    const l = e.offset || 0, s = e.limit || d.length;
    d = d.slice(l, l + s);
  }
  return { records: d, total: o, filtered: i };
}
function Ys(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [o, d] of Object.entries(e))
      if (typeof d == "function")
        try {
          a[o] = d(n);
        } catch {
          a[o] = void 0;
        }
    return a;
  });
}
function Js(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const o of Object.keys(e || {})) {
    if (!t.includes(o)) return !0;
    const d = e[o] && e[o].indexes || [], i = n && n[o] || [];
    if (d.some((l) => !i.includes(l))) return !0;
  }
  return !1;
}
function Ir(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function Zs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const a = /* @__PURE__ */ new Map();
    for (const o of n) {
      const d = o == null ? void 0 : o.id;
      if (typeof d != "string" && typeof d != "number") return null;
      a.set(d, o);
    }
    return Array.from(a.values()).sort((o, d) => typeof o.id != typeof d.id ? typeof o.id == "number" ? -1 : 1 : o.id < d.id ? -1 : o.id > d.id ? 1 : 0);
  } catch {
    return null;
  }
}
const Mt = "ashlar_data_store";
function to({ name: t = Mt, getIdb: e, getRequiredStores: n, metaStore: a, onBlocked: o, warn: d }) {
  const i = typeof t == "string" && t.trim() ? t.trim() : Mt;
  let l = null, s = null;
  function r(f) {
    const g = () => {
      l === f && (l = null, s = null);
    };
    f.onversionchange = () => {
      f.close(), g();
    }, f.onclose = g, l = f, s = null;
  }
  function c() {
    if (l) return Promise.resolve(l);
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
    const u = new Promise((p) => {
      const b = (_) => {
        s === u && (s = null), d(_), p(null);
      }, m = n(), h = Object.keys(m);
      g.onerror = () => b("[ashlar-data-store] IndexedDB open failed"), g.onsuccess = (_) => {
        const A = _.target.result;
        try {
          const T = Array.from(A.objectStoreNames), x = h.filter((N) => T.includes(N));
          let y = {};
          if (x.length > 0) {
            const N = A.transaction(x, "readonly");
            for (const k of x)
              y[k] = Array.from(N.objectStore(k).indexNames);
          }
          if (!Js(T, m, y, a))
            return r(A), p(A);
          const S = A.version;
          A.close();
          const L = f.open(i, S + 1);
          let I = !1, M = null;
          L.onblocked = () => {
            d("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), o(), M || (M = setTimeout(() => {
              I || (I = !0, b("[ashlar-data-store] Database upgrade timed out while blocked"));
            }, 5e3));
          }, L.onerror = () => {
            I || (M && clearTimeout(M), I = !0, b("[ashlar-data-store] Database upgrade failed"));
          }, L.onupgradeneeded = (N) => {
            const k = N.target.result, E = N.target.transaction;
            k.objectStoreNames.contains(a) || k.createObjectStore(a, { keyPath: "key" });
            for (const w of h)
              if (k.objectStoreNames.contains(w)) {
                const C = E.objectStore(w);
                for (const R of m[w].indexes)
                  C.indexNames.contains(R) || C.createIndex(R, R, { unique: !1 });
              } else {
                const C = k.createObjectStore(w, { keyPath: "id" });
                for (const R of m[w].indexes)
                  C.createIndex(R, R, { unique: !1 });
              }
          }, L.onsuccess = (N) => {
            if (I) {
              N.target.result && N.target.result.close();
              return;
            }
            M && clearTimeout(M), I = !0;
            const k = N.target.result;
            r(k), p(k);
          };
        } catch {
          try {
            A && A.close();
          } catch {
          }
          b("[ashlar-data-store] Database upgrade failed");
        }
      };
    });
    return s = u, u;
  }
  return { get: c };
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(O, B, H) {
    const Q = O.getAttribute(B);
    if (Q === "never" || Q === "-1") return -1;
    const W = parseInt(Q, 10);
    return isNaN(W) ? H : W;
  }
  const a = {
    "data-ashlar-data-store": { type: "marker", effect: Kt, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-db": { type: "string", fallback: Mt, effect: Kt, description: "IndexedDB database name (namespace). All data-store elements on a page must use the same value." },
    "data-ashlar-data-store-indexes": { type: "list", effect: Kt, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: Hn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Dt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, o = et(a), d = "_meta", i = "1.0", l = /* @__PURE__ */ Object.create(null);
  function s(O) {
    O && O.name === "QuotaExceededError" && q(document, "ashlar-data-store:quota-exceeded", { error: O });
  }
  function r() {
    const O = {};
    for (const B of document.querySelectorAll(`[${t}]`)) {
      const H = B.id;
      if (H) {
        const Q = B.getAttribute("data-ashlar-data-store-indexes") || "";
        O[H] = {
          indexes: Q.split(",").map((W) => W.trim()).filter(Boolean)
        };
      }
    }
    return O;
  }
  let c = null, f = null;
  function g(O) {
    if (!O) return Mt;
    const B = O.getAttribute("data-ashlar-data-store-db");
    if (B === null) return Mt;
    const H = B.trim();
    return H || (j('[ashlar-data-store] Empty data-ashlar-data-store-db attribute — falling back to "' + Mt + '"', O), Mt);
  }
  function u(O) {
    if (f) return f;
    const B = O || (typeof document < "u" ? document.querySelector(`[${t}]`) : null);
    return c = g(B), f = to({
      name: c,
      getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
      getRequiredStores: r,
      metaStore: d,
      onBlocked: () => q(document, "ashlar-data-store:blocked", { db: c }),
      warn: (H) => j(H)
    }), f;
  }
  const p = () => u().get();
  async function b(O) {
    if (!Ee() || !O) return O;
    const B = { ...O }, H = B.id, Q = await Ci(B);
    return !Q || !Q.encrypted ? O : {
      ...Q,
      id: H
    };
  }
  async function m(O) {
    return !O || !O.encrypted || !Ee() ? O : Li(O, { silent: !0 });
  }
  const h = (O, B) => p().then((H) => H ? H.transaction(O, B).objectStore(O) : null);
  function _(O) {
    return new Promise((B, H) => {
      O.onsuccess = () => B(O.result), O.onerror = () => H(O.error);
    });
  }
  const A = (O) => h(O, "readonly").then((B) => B ? _(B.getAll()) : []).then((B) => Ee() ? Promise.all(B.map((H) => m(H))) : B), T = (O) => {
    if (typeof O == "string" && O.trim() !== "") {
      const B = Number(O);
      return Number.isFinite(B) && String(B) === O.trim() ? B : void 0;
    }
    if (typeof O == "number" && Number.isFinite(O)) return String(O);
  }, x = (O, B) => h(O, "readonly").then((H) => H ? _(H.get(B)).then((Q) => {
    if (Q !== void 0) return Q;
    const W = T(B);
    return W === void 0 ? null : _(H.get(W));
  }) : null).then((H) => H ? m(H) : null), y = (O) => h(O, "readonly").then((B) => B ? _(B.count()) : 0), v = (O) => h(d, "readonly").then((B) => B ? _(B.get(O)) : null);
  function S(O) {
    if (O._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function L(O, {
    records: B = [],
    ids: H = [],
    resolveIds: Q = !1,
    reset: W = !1,
    snapshot: J = !0,
    syncedAt: xt = O.lastSyncedAt,
    total: be
  } = {}) {
    S(O);
    const jt = Ee() ? await Promise.all(B.map(b)) : B, we = await p();
    if (S(O), !we) throw new Error("IndexedDB is unavailable");
    const It = O._writing = we.transaction(J ? [O._name, d] : O._name, "readwrite"), Jn = new Promise((_t, ne) => {
      It.oncomplete = _t, It.onabort = () => ne(It.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const _t = It.objectStore(O._name);
      W && _t.clear();
      for (const Vt of jt) _t.put(Vt);
      if (Q && H.length) {
        const Vt = await Promise.all(H.map((ve) => _(_t.getKey(ve))));
        H = H.map((ve, Ja) => Vt[Ja] === void 0 ? T(ve) : ve);
      }
      for (const Vt of H) Vt !== void 0 && _t.delete(Vt);
      const ne = be !== void 0 ? be : await _(_t.count());
      return J && It.objectStore(d).put({
        key: O._name,
        schema_version: i,
        last_synced_at: xt,
        has_cache: !W || xt !== null,
        record_count: ne
      }), await Jn, S(O), ne;
    } catch (_t) {
      try {
        It.abort();
      } catch {
      }
      throw await Jn.catch(() => {
      }), O._destroyed || s(It.error || _t), It.error || _t;
    } finally {
      O._writing = null;
    }
  }
  function I(O) {
    if (this.dom = O, this._name = O.id, this._name || j("[ashlar-data-store] missing id — the store cannot be addressed", O), tt(this, O, o), !f)
      u(O);
    else {
      const B = g(O);
      B !== c && j(`[ashlar-data-store] Conflicting data-ashlar-data-store-db="${B}" on #${this._name || "(anonymous)"} ignored — using "${c}"`, O);
    }
    return this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), l[this._name] = this, M(this), this.ready = P(this), this;
  }
  function M(O) {
    O._handlers = {
      create: (B) => k(O, "create", B.detail, () => w(O, B.detail)),
      update: (B) => k(O, "update", B.detail, () => C(O, B.detail)),
      delete: (B) => k(O, "delete", B.detail, () => R(O, B.detail)),
      "bulk-delete": (B) => k(O, "bulk-delete", B.detail, () => D(O, B.detail)),
      "force-sync": () => O.forceSync(),
      "apply-query": (B) => {
        const H = B.detail;
        if (!Array.isArray(H == null ? void 0 : H.records)) return;
        const Q = O.applyQuery(H.records, H.meta);
        typeof H.respondWith == "function" && H.respondWith(Q);
      },
      "apply-sync": (B) => {
        const H = B.detail;
        if (!Array.isArray(H == null ? void 0 : H.records) || !Array.isArray(H.deletedIds)) return;
        const Q = O.applySync(H.records, H.deletedIds, H.syncedAt, H.meta);
        typeof H.respondWith == "function" && H.respondWith(Q);
      },
      "sync-failed": (B) => {
        O.isSyncing = !1, q(O.dom, "ashlar-data-store:sync-error", {
          store: O._name,
          error: B.detail && B.detail.error,
          status: B.detail && B.detail.status
        });
      }
    };
    for (const [B, H] of Object.entries(O._handlers))
      O.dom.addEventListener(`ashlar-data-store:request-${B}`, H);
  }
  function N(O, B) {
    const H = O._mutationChain.then(async () => (S(O), await O.ready, S(O), B()));
    return O._mutationChain = H.then(() => {
    }, () => {
    }), H;
  }
  function k(O, B, H, Q) {
    return N(O, async () => {
      if (await O._population, S(O), O.initializationError) throw O.initializationError;
      return Q();
    }).catch((W) => {
      O._destroyed || (console.error("[ashlar-data-store] " + B + " failed:", W), q(O.dom, "ashlar-data-store:mutation-error", {
        store: O._name,
        action: B,
        requestId: H && H.requestId,
        error: W
      }));
    });
  }
  async function E(O, B) {
    const H = await L(O, B);
    S(O), O.totalCount = H, O.hasCache = O.isLoaded = O.canServe = !0;
  }
  async function w(O, { tempId: B, data: H = {}, requestId: Q } = {}) {
    const W = { ...H, id: B };
    await E(O, { records: [W] }), O._destroyed || q(O.dom, "ashlar-data-store:created", { store: O._name, record: W, tempId: B, requestId: Q });
  }
  async function C(O, { id: B, data: H = {}, requestId: Q } = {}) {
    const W = await x(O._name, B);
    if (!W) throw new Error(`Record not found: ${B}`);
    const J = { ...W, ...H, id: H.id === void 0 ? W.id : H.id };
    await E(O, { records: [J], ids: J.id !== W.id ? [W.id] : [] }), O._destroyed || q(O.dom, "ashlar-data-store:updated", { store: O._name, record: J, previous: W, requestId: Q });
  }
  async function R(O, { id: B, requestId: H } = {}) {
    const Q = await x(O._name, B);
    Q && await E(O, { ids: [Q.id] }), O._destroyed || q(O.dom, "ashlar-data-store:deleted", {
      store: O._name,
      id: Q ? Q.id : B,
      requestId: H,
      ...!Q && { missing: !0 }
    });
  }
  async function D(O, { ids: B = [], requestId: H } = {}) {
    const W = (await Promise.all(B.map((J) => x(O._name, J)))).filter(Boolean).map((J) => J.id);
    W.length && await E(O, { ids: W }), O._destroyed || q(O.dom, "ashlar-data-store:deleted", { store: O._name, ids: W, requestId: H });
  }
  function F(O) {
    let B = null;
    const H = O.dom.getAttribute("data-ashlar-data-store-seed");
    if (H && (B = document.getElementById(H), !B))
      try {
        B = document.querySelector(H);
      } catch {
      }
    return B || (B = O.dom.querySelector('script[type="application/json"]') || O.dom.querySelector("script")), B && B.textContent ? Zs(B.textContent) : null;
  }
  function P(O) {
    const B = F(O);
    return O._seedRecords = B, O._population = Promise.resolve(), B ? (O.lastSyncedAt = Math.floor(Date.now() / 1e3), O.totalCount = B.length, O.hasCache = !0, O.isLoaded = !0, O.canServe = !0, O.isInitialized = !0, O._readyTimer = setTimeout(() => {
      O._destroyed || (q(O.dom, "ashlar-data-store:ready", { store: O._name, count: O.totalCount, source: "seed" }), O._destroyed || q(O.dom, "ashlar-data-store:initialized", { store: O._name, hasCache: !0, lastSyncedAt: O.lastSyncedAt, count: O.totalCount, source: "seed" }));
    }, 0), O._population = p().then((H) => {
      if (!H) throw new Error("IndexedDB is unavailable");
      return L(O, { records: B, reset: !0 });
    }).then(() => {
      O._destroyed || (O._seedRecords = null);
    }), O._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : p().then((H) => {
      if (!H) throw new Error("IndexedDB is unavailable");
      return v(O._name);
    }).then(async (H) => {
      if (!O._destroyed) {
        if (H && H.schema_version !== i) {
          if (await L(O, { reset: !0 }), O._destroyed) return;
          H = null;
        }
        O.lastSyncedAt = (H == null ? void 0 : H.last_synced_at) || null, O.totalCount = (H == null ? void 0 : H.record_count) || 0, O.hasCache = (H == null ? void 0 : H.has_cache) === !0 || O.totalCount > 0, !(O.hasCache && (O.isLoaded = O.canServe = !0, q(O.dom, "ashlar-data-store:ready", { store: O._name, count: O.totalCount, source: "cache" }), O._destroyed)) && (O.isInitialized = !0, q(O.dom, "ashlar-data-store:initialized", { store: O._name, hasCache: O.hasCache, lastSyncedAt: O.lastSyncedAt, count: O.totalCount }));
      }
    }).catch((H) => {
      if (!O._destroyed)
        return O.isInitialized = !0, O.isLoaded = !1, O.canServe = !1, O.hasCache = !1, O.isSyncing = !1, O.initializationError = H, q(O.dom, "ashlar-data-store:initialization-error", { store: O._name, error: H }), { ok: !1, error: H };
    });
  }
  function U(O) {
    O.isSyncing = !0, q(O.dom, "ashlar-data-store:request-remote-sync", { since: O.lastSyncedAt });
  }
  const z = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function K(O, B, H) {
    return Qs(O, B, H);
  }
  function $(O, B) {
    return Ys(B, O.presenters && O.presenters.computed);
  }
  function G(O, B, H) {
    return Xs(B, H, O._searchFields, z);
  }
  const X = (O) => O._seedRecords ? Promise.resolve(O._seedRecords) : A(O._name), rt = (O, B) => {
    if (!O._seedRecords) return x(O._name, B);
    const H = T(B), Q = O._seedRecords.find((W) => W.id === B) || (H === void 0 ? null : O._seedRecords.find((W) => W.id === H));
    return Promise.resolve(Q || null);
  };
  function at(O) {
    O._seedRecords = null, O._population = Promise.resolve();
  }
  I.prototype.getAll = function(O = {}) {
    const B = this;
    return X(B).then((H) => {
      const Q = G(B, H, O);
      return {
        data: $(B, Q.records),
        total: Q.total,
        filtered: Q.filtered
      };
    });
  }, I.prototype.getById = function(O) {
    return rt(this, O).then((B) => B ? $(this, [B])[0] : null);
  }, I.prototype.count = function(O) {
    return !(O && Object.keys(O).length > 0) && !this._seedRecords ? y(this._name) : X(this).then((H) => $a(H, O).length);
  }, I.prototype.aggregate = function(O, B) {
    return X(this).then((H) => K(H, O, B));
  }, I.prototype.setPresenters = function(O) {
    this.presenters = O;
  }, Object.defineProperty(I.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), I.prototype.applySync = function(O, B, H, Q) {
    Q = Q || {};
    const W = this;
    return N(W, async () => {
      await W._population;
      const J = await L(W, { records: O, ids: B, resolveIds: !0, syncedAt: H, total: Q.total });
      S(W), W.totalCount = J, W.hasCache = !0;
      const xt = !W.isLoaded;
      return W.isLoaded = !0, W.canServe = !0, W.isSyncing = !1, W.lastSyncedAt = H, xt ? (q(W.dom, "ashlar-data-store:loaded", { store: W._name, count: W.totalCount, meta: Q }), W._destroyed || q(W.dom, "ashlar-data-store:ready", { store: W._name, count: W.totalCount, source: "server", meta: Q })) : q(W.dom, "ashlar-data-store:synced", {
        store: W._name,
        added: O.length,
        deleted: B.length,
        changed: !0,
        meta: Q
      }), { ok: !0 };
    }).catch((J) => {
      if (W._destroyed) return Ir(J);
      W.isSyncing = !1;
      const xt = J && J.message ? J.message : String(J);
      return console.error("[ashlar-data-store] applySync failed:", J), q(W.dom, "ashlar-data-store:sync-error", {
        store: W._name,
        error: xt
      }), Ir(J);
    });
  }, I.prototype.applyQuery = function(O, B) {
    B = B || {};
    const H = this;
    return N(H, async () => {
      try {
        await H._population;
      } catch {
        return H._destroyed ? [] : $(H, O);
      }
      const Q = await L(H, { records: O, snapshot: !1, total: B.total });
      return S(H), H.totalCount = Q, O.length > 0 && (H.canServe = !0), $(H, O);
    }).catch((Q) => (H._destroyed || console.error("[ashlar-data-store] applyQuery failed:", Q), []));
  }, I.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || U(this);
  }, I.prototype.fullReload = function() {
    const O = this;
    return N(O, async () => {
      await O._population.catch(() => {
      }), await L(O, { reset: !0, syncedAt: null }), at(O), O.isLoaded = O.hasCache = O.canServe = !1, O.lastSyncedAt = null, O.totalCount = 0, U(O);
    }).catch((B) => {
      if (!O._destroyed) throw B;
    });
  }, I.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [O, B] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ashlar-data-store:request-${O}`, B);
        this._handlers = null;
      }
      l[this._name] === this && delete l[this._name], delete this.dom[e];
    }
  };
  function ut() {
    const O = Object.values(l);
    for (const W of O) clearTimeout(W._readyTimer);
    const B = O.map((W) => Promise.all([W.ready, W._population.catch(() => {
    }), W._mutationChain])), H = Promise.all(B).then(() => p()).then((W) => {
      if (!W) return !1;
      const J = Array.from(W.objectStoreNames);
      return new Promise((xt, be) => {
        const jt = W.transaction(J, "readwrite");
        J.forEach((we) => jt.objectStore(we).clear()), jt.oncomplete = () => xt(!0), jt.onabort = () => be(jt.error);
      });
    }).then((W) => {
      W && O.forEach((J) => {
        J._destroyed || (at(J), J.isLoaded = !1, J.canServe = !1, J.isInitialized = !0, J.initializationError = null, J.hasCache = !1, J.isSyncing = !1, J.lastSyncedAt = null, J.totalCount = 0);
      });
    }), Q = H.catch(() => {
    });
    for (const W of O) W._mutationChain = Q;
    return H;
  }
  const At = "data-ashlar-data-store-frozen";
  function Kt(O, B) {
    O.setAttribute(At, B);
  }
  const ye = V(t, e, I, "ashlar-data-store", {
    attributes: a
  });
  ye.clearAll = ut, ye.init = ye, ye.setStorageKey = dr, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = dr);
})();
const eo = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Ot(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const a = String(e);
    return n === 0 ? a.replace(/\/+$/, "") : a.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function no(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, eo);
  if (e && typeof e == "object")
    for (const o in e)
      e[o] !== void 0 && e[o] !== null && e[o] !== "" && (n[o] = e[o]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((o) => {
    const d = t.filters[o];
    Array.isArray(d) && d.length > 0 && a.append(o, d.join(","));
  }), a.toString();
}
function ro(t, e, n) {
  let a = Ot(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function Rr(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(u) {
    const p = u[e];
    p && p.refreshConfig();
  }
  function o(u) {
    return u.getAttribute("data-ashlar-api-path") || u.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const d = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: Z, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: o, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: o, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: Z, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = et(d);
  function l(u) {
    return u.ok ? u.status === 204 ? null : u.json() : u.json().catch(() => null).then((p) => {
      const b = new Error("HTTP " + u.status + ": " + u.statusText);
      throw b.status = u.status, b.data = p, b;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function c(u, p) {
    return !u || p == null ? u || "query" : (s.has(u) || s.set(u, ++r), "page:" + s.get(u) + ":" + p);
  }
  function f(u) {
    return this.dom = u, tt(this, u, i), u[e] = this, u[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, g(this), this;
  }
  f.prototype.refreshConfig = function() {
    const u = this.dom;
    this.credentials = "same-origin", this.headers = Ur(this.rawHeaders);
    const p = {}, b = u.getAttribute("data-ashlar-api-param-offset");
    b && (p.offset = b);
    const m = u.getAttribute("data-ashlar-api-param-limit");
    m && (p.limit = m);
    const h = u.getAttribute("data-ashlar-api-param-search");
    h && (p.search = h);
    const _ = u.getAttribute("data-ashlar-api-param-sort-field");
    _ && (p.sortField = _);
    const A = u.getAttribute("data-ashlar-api-param-sort-dir");
    A && (p.sortDir = A), this.paramKeys = p;
    const T = u.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = T !== null ? +T : 200, q(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, f.prototype._reqHeaders = function(u) {
    const p = Object.assign({}, this.headers);
    return !p.Accept && !p.accept && (p.Accept = "application/json"), !p["Content-Type"] && !p["content-type"] && (p["Content-Type"] = "application/json"), u && (p["X-Idempotency-Key"] = u), p;
  }, f.prototype.cancel = function(u) {
    return u && this._inflight.has(u) ? (this._inflight.get(u).abort(), this._inflight.delete(u), !0) : !1;
  }, f.prototype.fetchDelta = function(u, p) {
    const b = this;
    let m = Ot(b.baseUrl, b.path);
    u != null && u !== "" && (m += (m.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(u));
    const h = p || "sync";
    b._inflight.has(h) && b._inflight.get(h).abort();
    const _ = new AbortController();
    return b._inflight.set(h, _), window.fetch(m, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: _.signal
    }).then(l).finally(function() {
      b._inflight.get(h) === _ && b._inflight.delete(h);
    });
  }, f.prototype.query = function(u, p) {
    const b = this, m = no(u, b.paramKeys), h = ro(b.baseUrl, b.path, m), _ = c(p, u && u.offset);
    b._inflight.has(_) && b._inflight.get(_).abort();
    const A = new AbortController();
    return b._inflight.set(_, A), window.fetch(h, {
      method: "GET",
      headers: b._reqHeaders(),
      credentials: b.credentials,
      signal: A.signal
    }).then(l).finally(function() {
      b._inflight.get(_) === A && b._inflight.delete(_);
    });
  }, f.prototype.create = function(u, p, b) {
    const m = this;
    return window.fetch(Ot(m.baseUrl, p || m.path), {
      method: "POST",
      headers: m._reqHeaders(b),
      credentials: m.credentials,
      body: JSON.stringify(u)
    }).then(l);
  }, f.prototype.update = function(u, p, b, m, h) {
    const _ = this;
    b != null && (p = Object.assign({}, p, { expected_version: b }));
    const A = m ? Ot(_.baseUrl, m) : Ot(_.baseUrl, _.path, u);
    return window.fetch(A, {
      method: "PUT",
      headers: _._reqHeaders(h),
      credentials: _.credentials,
      body: JSON.stringify(p)
    }).then(l);
  }, f.prototype.delete = function(u, p, b) {
    const m = this;
    return window.fetch(Ot(m.baseUrl, p || m.path, u), {
      method: "DELETE",
      headers: m._reqHeaders(b),
      credentials: m.credentials
    }).then(l);
  }, f.prototype.bulkDelete = function(u, p, b) {
    const m = this;
    return window.fetch(Ot(m.baseUrl, p || m.path, "bulk-delete"), {
      method: "DELETE",
      headers: m._reqHeaders(b),
      credentials: m.credentials,
      body: JSON.stringify({ ids: u })
    }).then(l);
  };
  function g(u) {
    u._handlers = {
      sync: function(p) {
        const b = p.detail || {}, m = b.meta && b.meta.targetEl ? b.meta.targetEl : null;
        u.fetchDelta(b.since, m).then(function(h) {
          q(u.dom, "ashlar-api-connector:fetched", { data: h, since: b.since, meta: b.meta || null });
        }).catch(function(h) {
          h && h.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            since: b.since,
            meta: b.meta || null
          });
        });
      },
      query: function(p) {
        const b = p.detail || {}, m = b.query || b, h = b.meta && b.meta.targetEl ? b.meta.targetEl : null, _ = c(h, m.offset), A = u.queryDebounce;
        function T(y, v, S) {
          u.query(v, S).then(function(L) {
            const I = L || {};
            q(u.dom, "ashlar-api-connector:fetched", {
              data: I.data || (Array.isArray(I) ? I : []),
              total: I.total,
              filtered: I.filtered,
              offset: v.offset,
              queryGen: v.queryGen,
              meta: y.meta || null
            });
          }).catch(function(L) {
            L && L.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
              action: "query",
              error: L.message,
              status: L.status || 0,
              data: L.data || null,
              meta: y.meta || null
            });
          });
        }
        if (A === 0) {
          T(b, m, h);
          return;
        }
        u._queryTimers.has(_) && clearTimeout(u._queryTimers.get(_));
        const x = setTimeout(function() {
          u._queryTimers.delete(_), T(b, m, h);
        }, A);
        u._queryTimers.set(_, x);
      },
      cancel: function(p) {
        const b = p.detail || {}, m = b.meta && b.meta.targetEl ? b.meta.targetEl : b.targetEl || b.key;
        m && u.cancel(m);
      },
      create: function(p) {
        const b = p.detail || {};
        u.create(b.data, b.url, b.idempotencyKey).then(function(m) {
          const h = Rr(m);
          q(u.dom, "ashlar-api-connector:created", {
            record: h.record,
            tempId: b.tempId,
            message: h.message,
            meta: b.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "create",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            tempId: b.tempId,
            meta: b.meta || null
          });
        });
      },
      update: function(p) {
        const b = p.detail || {};
        u.update(b.id, b.data, b.expected_version, b.url, b.idempotencyKey).then(function(m) {
          const h = Rr(m);
          q(u.dom, "ashlar-api-connector:updated", {
            record: h.record,
            id: b.id,
            message: h.message,
            meta: b.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "update",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            id: b.id,
            conflictData: m.status === 409 ? m.data : null,
            meta: b.meta || null
          });
        });
      },
      delete: function(p) {
        const b = p.detail || {};
        u.delete(b.id, b.url, b.idempotencyKey).then(function(m) {
          const h = m && m.message ? m.message : null;
          q(u.dom, "ashlar-api-connector:deleted", {
            response: m,
            id: b.id,
            message: h,
            meta: b.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            id: b.id,
            meta: b.meta || null
          });
        });
      },
      bulkDelete: function(p) {
        const b = p.detail || {};
        u.bulkDelete(b.ids, b.url, b.idempotencyKey).then(function(m) {
          const h = m && m.message ? m.message : null;
          q(u.dom, "ashlar-api-connector:bulk-deleted", {
            response: m,
            ids: b.ids,
            message: h,
            meta: b.meta || null
          });
        }).catch(function(m) {
          m && m.name === "AbortError" || q(u.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: m.message,
            status: m.status || 0,
            data: m.data || null,
            ids: b.ids,
            meta: b.meta || null
          });
        });
      }
    }, u.dom.addEventListener("ashlar-api-connector:request-sync", u._handlers.sync), u.dom.addEventListener("ashlar-api-connector:request-query", u._handlers.query), u.dom.addEventListener("ashlar-api-connector:request-cancel", u._handlers.cancel), u.dom.addEventListener("ashlar-api-connector:request-create", u._handlers.create), u.dom.addEventListener("ashlar-api-connector:request-update", u._handlers.update), u.dom.addEventListener("ashlar-api-connector:request-delete", u._handlers.delete), u.dom.addEventListener("ashlar-api-connector:request-bulk-delete", u._handlers.bulkDelete);
  }
  f.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const u = this;
    u._inflight && (u._inflight.forEach(function(p) {
      p.abort();
    }), u._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(p) {
      p && clearTimeout(p);
    }), this._queryTimers.clear()), this._handlers && (u.dom.removeEventListener("ashlar-api-connector:request-sync", u._handlers.sync), u.dom.removeEventListener("ashlar-api-connector:request-query", u._handlers.query), u.dom.removeEventListener("ashlar-api-connector:request-cancel", u._handlers.cancel), u.dom.removeEventListener("ashlar-api-connector:request-create", u._handlers.create), u.dom.removeEventListener("ashlar-api-connector:request-update", u._handlers.update), u.dom.removeEventListener("ashlar-api-connector:request-delete", u._handlers.delete), u.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", u._handlers.bulkDelete), u._handlers = null), delete this.dom[e], delete this.dom[n];
  }, V(t, e, f, "ashlar-api-connector", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(p) {
    const b = p[e];
    b && b.refreshConfig();
  }
  const o = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: Z, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: Z, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: Z, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, d = et(o);
  function i(p) {
    const b = p && p.content !== void 0 ? p.content : p, m = p && p.message ? p.message : null;
    return { content: b, message: m };
  }
  function l(p) {
    return this.dom = p, tt(this, p, d), p[e] = this, p[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, u(this), this;
  }
  l.prototype.refreshConfig = function() {
    const p = this.dom;
    this.credentials = "same-origin";
    const b = p.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = Ur(b, "ashlar-couchdb-connector"), this.auth && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), b.toLowerCase().includes("authorization") && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(p, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(p, b, m) {
    const h = Object.assign({}, re(p.headers, p.auth), m || {});
    return b && (h["Idempotency-Key"] = b), h;
  }
  l.prototype.fetchDelta = function(p) {
    const b = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const m = this._deltaController.signal, h = ["include_docs=true", "feed=normal"];
    p && h.push("since=" + encodeURIComponent(p));
    const _ = Rt(b.url, b.db, "_changes") + "?" + h.join("&");
    return window.fetch(_, { method: "GET", headers: re(b.headers, b.auth), credentials: b.credentials, signal: m }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const T = A.results || [];
      return {
        data: T.filter((x) => !x.deleted && x.doc).map((x) => Object.assign({}, x.doc, { id: x.doc._id })),
        deleted: T.filter((x) => x.deleted).map((x) => x.id),
        synced_at: A.last_seq || p || ""
      };
    }).finally(() => {
      b._deltaController && b._deltaController.signal === m && (b._deltaController = null);
    });
  };
  function r(p, b, m) {
    const h = Object.assign({ _id: b.id }, b);
    return h._id || delete h._id, window.fetch(Rt(p.url, p.db), {
      method: "POST",
      headers: s(p, m),
      credentials: p.credentials,
      body: JSON.stringify(h)
    }).then((_) => {
      if (!_.ok) throw new Error("HTTP " + _.status + ": " + _.statusText);
      return _.json();
    }).then((_) => {
      const A = i(_), T = A.content;
      return { record: Object.assign({}, h, { id: T.id, _id: T.id, _rev: T.rev }), message: A.message };
    });
  }
  l.prototype.create = function(p, b) {
    return r(this, p, b).then((m) => m.record);
  };
  function c(p, b, m, h) {
    const _ = Object.assign({ id: String(b), _id: String(b) }, m), A = _._rev || _.rev;
    return (A ? Promise.resolve(A) : window.fetch(Rt(p.url, p.db, null, b), { method: "GET", headers: re(p.headers, p.auth), credentials: p.credentials }).then((x) => {
      if (!x.ok) throw new Error("Could not retrieve document for revision mapping");
      return x.json().then((y) => y._rev);
    })).then((x) => {
      const y = Object.assign({}, _, { _rev: x });
      delete y.rev;
      const v = s(p, h, { "If-Match": x });
      return window.fetch(Rt(p.url, p.db, null, b), {
        method: "PUT",
        headers: v,
        credentials: p.credentials,
        body: JSON.stringify(y)
      }).then((S) => {
        if (S.ok) return S.json().then((L) => {
          const I = i(L);
          return { record: Object.assign({}, y, { _rev: I.content.rev }), message: I.message };
        });
        if (S.status === 409) return S.json().then((L) => {
          const I = new Error("Conflict");
          throw I.status = 409, I.data = L, I;
        });
        throw new Error("HTTP " + S.status + ": " + S.statusText);
      });
    });
  }
  l.prototype.update = function(p, b, m) {
    return c(this, p, b, m).then((h) => h.record);
  };
  function f(p, b, m, h) {
    return (m ? Promise.resolve(m) : window.fetch(Rt(p.url, p.db, null, b), { method: "GET", headers: re(p.headers, p.auth), credentials: p.credentials }).then((A) => {
      if (!A.ok) throw new Error("Could not retrieve document for revision delete");
      return A.json().then((T) => T._rev);
    })).then((A) => {
      const T = Rt(p.url, p.db, null, b) + "?rev=" + encodeURIComponent(A);
      return window.fetch(T, { method: "DELETE", headers: s(p, h), credentials: p.credentials }).then((x) => {
        if (!x.ok) throw new Error("HTTP " + x.status + ": " + x.statusText);
        return x.json();
      }).then((x) => {
        const y = i(x);
        return { response: y.content, message: y.message };
      });
    });
  }
  l.prototype.delete = function(p, b, m) {
    return f(this, p, b, m).then((h) => h.response);
  };
  function g(p, b, m) {
    return !b || b.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Rt(p.url, p.db, "_all_docs"), {
      method: "POST",
      headers: re(p.headers, p.auth),
      credentials: p.credentials,
      body: JSON.stringify({ keys: b })
    }).then((h) => {
      if (!h.ok) throw new Error("HTTP " + h.status + ": " + h.statusText);
      return h.json();
    }).then((h) => {
      const A = (h.rows || []).filter((T) => !T.error && T.value && T.value.rev).map((T) => ({ _id: T.id, _rev: T.value.rev, _deleted: !0 }));
      return A.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Rt(p.url, p.db, "_bulk_docs"), {
        method: "POST",
        headers: s(p, m),
        credentials: p.credentials,
        body: JSON.stringify({ docs: A })
      }).then((T) => {
        if (!T.ok) throw new Error("HTTP " + T.status + ": " + T.statusText);
        return T.json();
      }).then((T) => {
        const x = i(T);
        return { response: { ok: !0, results: x.content, deletedCount: A.length }, message: x.message };
      });
    });
  }
  l.prototype.bulkDelete = function(p, b) {
    return g(this, p, b).then((m) => m.response);
  };
  function u(p) {
    p._handlers = {
      sync: function(b) {
        const m = b.detail || {};
        p.fetchDelta(m.since).then(function(h) {
          q(p.dom, "ashlar-couchdb-connector:fetched", { data: h, since: m.since, meta: m.meta || null });
        }).catch(function(h) {
          h && h.name === "AbortError" || q(p.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: h.message,
            status: h.status || 0,
            since: m.since,
            meta: m.meta || null
          });
        });
      },
      create: function(b) {
        const m = b.detail || {};
        r(p, m.data, m.idempotencyKey).then(function(h) {
          q(p.dom, "ashlar-couchdb-connector:created", { record: h.record, tempId: m.tempId, message: h.message, meta: m.meta || null });
        }).catch(function(h) {
          q(p.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: h.message,
            status: h.status || 0,
            tempId: m.tempId,
            meta: m.meta || null
          });
        });
      },
      update: function(b) {
        const m = b.detail || {}, h = Object.assign({}, m.data);
        m.expected_version !== void 0 && (h._rev = m.expected_version), c(p, m.id, h, m.idempotencyKey).then(function(_) {
          q(p.dom, "ashlar-couchdb-connector:updated", { record: _.record, id: m.id, message: _.message, meta: m.meta || null });
        }).catch(function(_) {
          q(p.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: _.message,
            status: _.status || 0,
            id: m.id,
            data: _.status === 409 ? _.data : null,
            conflictData: _.status === 409 ? _.data : null,
            meta: m.meta || null
          });
        });
      },
      delete: function(b) {
        const m = b.detail || {};
        f(p, m.id, m.rev, m.idempotencyKey).then(function(h) {
          q(p.dom, "ashlar-couchdb-connector:deleted", { response: h.response, id: m.id, message: h.message, meta: m.meta || null });
        }).catch(function(h) {
          q(p.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: h.message,
            status: h.status || 0,
            id: m.id,
            meta: m.meta || null
          });
        });
      },
      bulkDelete: function(b) {
        const m = b.detail || {};
        g(p, m.ids, m.idempotencyKey).then(function(h) {
          q(p.dom, "ashlar-couchdb-connector:bulk-deleted", { response: h.response, ids: m.ids, message: h.message, meta: m.meta || null });
        }).catch(function(h) {
          q(p.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: h.message,
            status: h.status || 0,
            ids: m.ids,
            meta: m.meta || null
          });
        });
      }
    }, p.dom.addEventListener("ashlar-couchdb-connector:request-sync", p._handlers.sync), p.dom.addEventListener("ashlar-couchdb-connector:request-create", p._handlers.create), p.dom.addEventListener("ashlar-couchdb-connector:request-update", p._handlers.update), p.dom.addEventListener("ashlar-couchdb-connector:request-delete", p._handlers.delete), p.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", p._handlers.bulkDelete);
  }
  l.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const p = this;
    p._deltaController && (p._deltaController.abort(), p._deltaController = null), p._handlers && (p.dom.removeEventListener("ashlar-couchdb-connector:request-sync", p._handlers.sync), p.dom.removeEventListener("ashlar-couchdb-connector:request-create", p._handlers.create), p.dom.removeEventListener("ashlar-couchdb-connector:request-update", p._handlers.update), p.dom.removeEventListener("ashlar-couchdb-connector:request-delete", p._handlers.delete), p.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", p._handlers.bulkDelete), p._handlers = null), delete this.dom[e], delete this.dom[n];
  }, V(t, e, l, "ashlar-couchdb-connector", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, o = 3e4;
  function d(g) {
    const u = g[e];
    u && (u.command === "connect" ? u._open() : u._disconnect());
  }
  function i(g) {
    const u = g[e];
    !u || u.command !== "connect" || (u._drop("url-changed"), u._open());
  }
  const l = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: d, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: Z, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = et(l), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function c(g, u) {
    return g === "sync" ? { since: u.since } : g === "query" ? { query: u.query || {} } : g === "create" ? { data: u.data, idempotencyKey: u.idempotencyKey } : g === "update" ? { id: u.id, data: u.data, expected_version: u.expected_version, idempotencyKey: u.idempotencyKey } : g === "delete" ? { id: u.id, idempotencyKey: u.idempotencyKey } : { ids: u.ids, idempotencyKey: u.idempotencyKey };
  }
  function f(g) {
    this.dom = g, tt(this, g, s), g[e] = this, g[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const u = this;
    this._onRequest = function(p) {
      u._request(r[p.type], p.detail || {});
    };
    for (const p in r) g.addEventListener(p, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  f.prototype._open = function() {
    if (this._socket || this._timer) return;
    const g = this, u = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ashlar-websocket-connector:connecting", { url: u, attempt: this._attempt });
    let p;
    try {
      p = new WebSocket(u);
    } catch (b) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, b.message), this._held = [], q(this.dom, "ashlar-websocket-connector:disconnected", { url: u, code: 0, reason: b.message, willReconnect: !1 });
      return;
    }
    this._socket = p, p.onopen = function() {
      g._status = "connected", g._attempt = 0, q(g.dom, "ashlar-websocket-connector:connected", { url: u });
      const b = g._held;
      g._held = [];
      for (let m = 0; m < b.length; m++) g._send(b[m]);
    }, p.onmessage = function(b) {
      g._receive(b.data);
    }, p.onclose = function(b) {
      g._socket = null, g._status = "disconnected", g._failPending("connection closed");
      const m = g.command === "connect";
      q(g.dom, "ashlar-websocket-connector:disconnected", { url: u, code: b.code, reason: b.reason, willReconnect: m }), m && g._scheduleReconnect();
    };
  }, f.prototype._scheduleReconnect = function() {
    const g = this, u = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), o);
    this._timer = setTimeout(function() {
      g._timer = null, g._open();
    }, u);
  }, f.prototype._drop = function(g) {
    const u = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, g), this._socket = null), u && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: g, willReconnect: !1 }));
  }, f.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, f.prototype._request = function(g, u) {
    const p = { ref: String(++this._seq), type: g, detail: u };
    this._status === "connected" ? this._send(p) : this.command === "connect" ? this._held.push(p) : this._fail(p, 0, "disconnected", null);
  }, f.prototype._send = function(g) {
    this._pending.set(g.ref, g), this._socket.send(JSON.stringify(Object.assign({ ref: g.ref, type: g.type }, c(g.type, g.detail))));
  }, f.prototype._receive = function(g) {
    let u;
    try {
      u = JSON.parse(g);
    } catch {
      j("[ashlar-websocket-connector] Ignored a frame that is not JSON:", g);
      return;
    }
    if (u.ref !== void 0) {
      const p = this._pending.get(String(u.ref));
      if (!p) return;
      this._pending.delete(p.ref), u.ok ? this._resolve(p, u.content, u.message || null) : this._fail(p, u.status || 0, u.error, u.data);
      return;
    }
    u.type === "changes" && q(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: u.data || [], deleted: u.deleted || [], synced_at: u.synced_at },
      since: null,
      meta: null
    });
  }, f.prototype._resolve = function(g, u, p) {
    const b = g.detail, m = b.meta || null, h = this.dom;
    if (g.type === "sync")
      q(h, "ashlar-websocket-connector:fetched", { data: u, since: b.since, meta: m });
    else if (g.type === "query") {
      const _ = b.query || {}, A = u || {};
      q(h, "ashlar-websocket-connector:fetched", {
        data: A.data || [],
        total: A.total,
        filtered: A.filtered,
        offset: _.offset,
        queryGen: _.queryGen,
        meta: m
      });
    } else g.type === "create" ? q(h, "ashlar-websocket-connector:created", { record: u, tempId: b.tempId, message: p, meta: m }) : g.type === "update" ? q(h, "ashlar-websocket-connector:updated", { record: u, id: b.id, message: p, meta: m }) : g.type === "delete" ? q(h, "ashlar-websocket-connector:deleted", { response: u, id: b.id, message: p, meta: m }) : q(h, "ashlar-websocket-connector:bulk-deleted", { response: u, ids: b.ids, message: p, meta: m });
  }, f.prototype._fail = function(g, u, p, b) {
    const m = g.detail;
    q(this.dom, "ashlar-websocket-connector:error", {
      action: g.type,
      error: p,
      status: u,
      data: b || null,
      conflictData: u === 409 && b || null,
      since: m.since,
      id: m.id,
      ids: m.ids,
      tempId: m.tempId,
      meta: m.meta || null
    });
  }, f.prototype._failAll = function(g, u) {
    for (let p = 0; p < g.length; p++) this._fail(g[p], 0, u, null);
  }, f.prototype._failPending = function(g) {
    const u = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(u, g);
  }, f.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const g in r) this.dom.removeEventListener(g, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, V(t, e, f, "ashlar-websocket-connector", {
    attributes: l
  });
})();
function ao(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function io(t, e) {
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function so(t, e) {
  const n = t || {}, a = e || {}, o = n.filters && typeof n.filters == "object" ? n.filters : {}, d = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, o, d),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class oo {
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
  const a = "data-ashlar-data-coordinator-search", o = "data-ashlar-data-coordinator-filters", d = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", l = {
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
  }, s = et(l), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function c(h) {
    const _ = h.getAttribute("data-ashlar-data-coordinator-connector");
    if (_) return h.querySelector(_) || document.querySelector(_) || document.getElementById(_);
    const A = h.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (A) return A;
    for (const T of h.querySelectorAll("*")) {
      if (T.ashlarConnector) return T;
      for (const x of T.attributes) if (x.name.startsWith("data-ashlar-") && x.name.endsWith("-connector")) return T;
    }
    return null;
  }
  function f(h) {
    var A;
    if (!h) return "ashlar-connector";
    if ((A = h.ashlarConnector) != null && A.namespace) return h.ashlarConnector.namespace;
    const _ = h.getAttribute("data-ashlar-connector");
    if (_ && _ !== "true") return _.startsWith("ashlar-") ? _ : "ashlar-" + _ + (_.endsWith("-connector") ? "" : "-connector");
    for (const T of h.attributes) if (T.name.startsWith("data-ashlar-") && T.name.endsWith("-connector")) return T.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function g(h) {
    const _ = this;
    return this.dom = h, tt(this, h, s), this._name || j("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", h), h[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new oo(), this._delivering = !1, this._queueQueryRefresh = Ht(() => {
      _._destroyed || _._refreshAll(null, !0);
    }), this.refreshMapper(), u(this), this._checkInitialSync(), this;
  }
  g.prototype._noAutosync = function(h) {
    var _;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((_ = h.storeEl) != null && _.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, g.prototype._isStale = function(h) {
    var A, T;
    const _ = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((A = h.storeEl) == null ? void 0 : A.getAttribute("data-ashlar-data-store-stale"));
    return _ === "never" || _ === "-1" ? !1 : !((T = h.store) != null && T.lastSyncedAt) || Date.now() / 1e3 - h.store.lastSyncedAt > (parseInt(_, 10) || 300);
  }, g.prototype._checkInitialSync = function() {
    const h = this, _ = this.findChildren();
    _.store && Promise.resolve(_.store.ready).then(() => {
      if (h._destroyed) return;
      const A = h.findChildren();
      A.store && A.connector && !h._noAutosync(A) && !A.store.isSyncing && (!A.store.hasCache || h._isStale(A)) && q(A.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((A) => h._reportError("store-initialize", A, null));
  }, g.prototype.refreshMapper = function() {
    var A, T;
    const h = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, _ = h && ((T = (A = window.Ashlar) == null ? void 0 : A.getDataMapper) == null ? void 0 : T.call(A, h)) || null;
    this.mapper = { ingress: (_ == null ? void 0 : _.ingress) || ((x) => x), egress: (_ == null ? void 0 : _.egress) || ((x) => x) };
  }, g.prototype.findChildren = function() {
    const h = this.dom.querySelector("[data-ashlar-data-store]"), _ = c(this.dom), A = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: h, connectorEl: _, queueEl: A, store: (h == null ? void 0 : h.ashlarDataStore) || null, connector: (_ == null ? void 0 : _.ashlarConnector) || (_ == null ? void 0 : _.ashlarApiConnector) || (_ == null ? void 0 : _.ashlarCouchDbConnector) || (_ == null ? void 0 : _.ashlarWebsocketConnector) || null, queue: (A == null ? void 0 : A.ashlarApiQueue) || null };
  }, g.prototype._fanOutRemote = function(h, _, A, T) {
    this._destroyed || (this.refreshMapper(), h.queue ? q(h.queueEl, "ashlar-api-queue:request-enqueue", A) : h.connector && q(h.connectorEl, f(h.connectorEl) + ":request-" + _, T));
  }, g.prototype._fanOutCreate = function(h, _, A) {
    const T = "_temp_" + yt(), x = this.mapper.egress(_);
    h.storeEl && q(h.storeEl, "ashlar-data-store:request-create", { tempId: T, data: x }), this._fanOutRemote(h, "create", { chainKey: T, op: "create", targetId: null, payload: x, expectedVersion: null, meta: { tempId: T, action: A } }, { data: x, url: A, meta: { entryId: yt(), queued: !1, op: "create", tempId: T } });
  }, g.prototype._fanOutUpdate = function(h, _, A, T, x) {
    const y = this, v = (S) => {
      if (y._destroyed) return;
      const L = y.mapper.egress(A);
      h.storeEl && q(h.storeEl, "ashlar-data-store:request-update", { id: _, data: L }), y._fanOutRemote(h, "update", { chainKey: _, op: "update", targetId: _, payload: L, expectedVersion: T, meta: { id: _, action: x, snapshot: S } }, { id: _, data: L, expected_version: T, url: x, meta: { entryId: yt(), queued: !1, op: "update", id: _, snapshot: S } });
    };
    h.store && typeof h.store.getById == "function" ? h.store.getById(_).then((S) => v(S ? Object.assign({}, S) : null)).catch(() => v(null)) : v(null);
  }, g.prototype._fanOutDelete = function(h, _) {
    const A = this, T = (x) => {
      A._destroyed || (h.storeEl && q(h.storeEl, "ashlar-data-store:request-delete", { id: _ }), A._fanOutRemote(h, "delete", { chainKey: _, op: "delete", targetId: _, payload: null, expectedVersion: null, meta: { id: _, snapshot: x } }, { id: _, meta: { entryId: yt(), queued: !1, op: "delete", id: _, snapshot: x } }));
    };
    h.store && typeof h.store.getById == "function" ? h.store.getById(_).then((x) => T(x ? Object.assign({}, x) : null)).catch(() => T(null)) : T(null);
  }, g.prototype._fanOutBulkDelete = function(h, _) {
    const A = _.join(",");
    h.storeEl && q(h.storeEl, "ashlar-data-store:request-bulk-delete", { ids: _ }), this._fanOutRemote(h, "bulk-delete", { chainKey: A, op: "bulk-delete", targetId: null, payload: { ids: _ }, expectedVersion: null, meta: { bulkKey: A, ids: _ } }, { ids: _, meta: { entryId: yt(), queued: !1, op: "bulk-delete", bulkKey: A } });
  }, g.prototype._requestStoreMutation = function(h, _, A) {
    if (!h.storeEl) return Promise.reject(new Error("Store element not found"));
    const T = yt(), x = this._mutationReceipts.wait(T);
    return q(h.storeEl, "ashlar-data-store:request-" + _, Object.assign({}, A, { requestId: T })), x;
  }, g.prototype._reportError = function(h, _, A) {
    this._destroyed || q(this.dom, "ashlar-data-coordinator:error", { operation: h, error: _, meta: A || null });
  }, g.prototype._owns = function(h) {
    var A;
    const _ = this._name || ((A = this.findChildren().storeEl) == null ? void 0 : A.id);
    return !!h && h === _;
  }, g.prototype._currentQuery = function() {
    const h = this.dom.getAttribute(d), _ = this.dom.getAttribute(i), A = new URLSearchParams(this.dom.getAttribute(o) || ""), T = {};
    for (const x of new Set(A.keys())) T[x] = A.getAll(x);
    return { search: this.dom.getAttribute(a) || "", filters: T, sort: h && _ ? { field: h, direction: _ } : null };
  }, g.prototype._refreshAll = function(h, _) {
    for (const [A, T, x] of r)
      for (const y of this.dom.ownerDocument.querySelectorAll(A))
        if (this._owns(y.getAttribute(T))) {
          if ((x === "table" || x === "list") && y.hasAttribute(x === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            q(y, "ashlar-" + x + (_ ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(y, x, null, h);
        }
  }, g.prototype._deliverWrites = function() {
    var _;
    if (this._delivering) return;
    this._delivering = !0;
    const h = this;
    Promise.resolve((_ = this.findChildren().store) == null ? void 0 : _.settled).then(() => {
      h._delivering = !1, h._destroyed || h._refreshAll(null, !1);
    });
  }, g.prototype._currentRead = function(h) {
    if (this._destroyed || !h.targetEl) return !1;
    const _ = this._boundQueries.get(h.targetEl);
    return _ && !this._owns(h.targetEl.getAttribute(_.attr)) ? !1 : h.requestId != null ? (_ == null ? void 0 : _.requestId) === h.requestId : h.queryGen == null || (_ == null ? void 0 : _.queryGen) == null || _.queryGen === h.queryGen;
  }, g.prototype._deliverRows = function(h, _, A, T) {
    const { targetEl: x, kind: y, offset: v, queryGen: S } = h;
    if (this._currentRead(h) && (v == null && q(x, "ashlar-" + y + ":set-loading", { loading: !1, queryGen: S }), this._currentRead(h))) {
      const L = { data: _, total: A, filtered: T, offset: v, queryGen: S };
      (y === "list" || y === "table") && typeof h.search == "string" && (L.search = h.search), q(x, "ashlar-" + y + ":set-data", L);
    }
  }, g.prototype._serveElement = function(h, _, A, T) {
    const x = this.findChildren(), y = x.store, v = this._boundQueries.get(h), S = A || v || {}, L = A ? A.queryGen : void 0, M = S.offset != null && (v == null ? void 0 : v.offset) != null && L === v.queryGen ? v.requestId : yt(), N = r.find(([, , R]) => R === _)[1];
    this._boundQueries.set(h, { ...S, queryGen: L, attr: N, requestId: M });
    const k = so(S, this._currentQuery()), E = { targetEl: h, kind: _, offset: S.offset, limit: S.limit, queryGen: L, requestId: M };
    (_ === "list" || _ === "table") && (E.search = k.search);
    const w = () => this._currentRead(E), C = this;
    return Promise.resolve(y == null ? void 0 : y.ready).then(() => {
      if (!w()) return;
      const R = io(y, x.connector);
      if (_ === "table" || _ === "list" || _ === "chart") {
        if (R === "remote") {
          q(h, "ashlar-" + _ + ":set-loading", { loading: !0, queryGen: E.queryGen }), w() && q(x.connectorEl, f(x.connectorEl) + ":request-query", { query: k, meta: E });
          return;
        }
        return R !== "store" ? q(h, "ashlar-" + _ + ":set-loading", { loading: !1, queryGen: E.queryGen }) : y.getAll(k).then((D) => C._deliverRows(E, D.data, (T == null ? void 0 : T.total) ?? D.total, (T == null ? void 0 : T.filtered) ?? D.filtered));
      }
      if (_ === "options") {
        if (R === "remote") return q(x.connectorEl, f(x.connectorEl) + ":request-query", { query: {}, meta: E });
        if (R === "store") return y.getAll({}).then((D) => w() && q(h, "ashlar-options:set-data", { data: D.data }));
      }
      if (_ === "stat") {
        let D = A == null ? void 0 : A.filters;
        if (!D) {
          const F = h.getAttribute("data-ashlar-stat-filter");
          if (F != null && F.includes(":")) {
            const P = F.split(":");
            D = { [P[0].trim()]: [P.slice(1).join(":").trim()] };
          }
        }
        if (R === "remote") return q(x.connectorEl, f(x.connectorEl) + ":request-query", { query: { filters: D }, meta: E });
        if (R === "store") return y.count(D).then((F) => w() && q(h, "ashlar-stat:set-count", { count: F }));
      }
    }).catch((R) => {
      w() && (p(E), C._reportError(_ + "-query", R, { targetEl: h, kind: _ }));
    });
  };
  function u(h) {
    const _ = h._unsubs = [], A = (k, E, w) => {
      k.addEventListener(E, w), _.push(() => k.removeEventListener(E, w));
    };
    A(h.dom, "ashlar-data-store:request-remote-sync", (k) => {
      var w;
      h.refreshMapper();
      const E = h.findChildren();
      E.store && E.connector && q(E.connectorEl, f(E.connectorEl) + ":request-sync", { since: (w = k.detail) == null ? void 0 : w.since, meta: { op: "sync" } });
    });
    const T = (k) => typeof k == "string" || Number.isFinite(k), x = (k) => k && typeof k == "object" && !Array.isArray(k);
    A(h.dom, "ashlar-data-coordinator:request-create", ({ detail: k }) => {
      x(k == null ? void 0 : k.data) && h._fanOutCreate(h.findChildren(), k.data, k.action);
    }), A(h.dom, "ashlar-data-coordinator:request-update", ({ detail: k }) => {
      T(k == null ? void 0 : k.id) && x(k.data) && h._fanOutUpdate(h.findChildren(), k.id, k.data, k.expected_version, k.action);
    }), A(h.dom, "ashlar-data-coordinator:request-delete", ({ detail: k }) => {
      T(k == null ? void 0 : k.id) && h._fanOutDelete(h.findChildren(), k.id);
    }), A(h.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: k }) => {
      Array.isArray(k == null ? void 0 : k.ids) && k.ids.length && k.ids.every(T) && h._fanOutBulkDelete(h.findChildren(), k.ids);
    }), A(h.dom, "ashlar-api-queue:send", (k) => h._onQueueSend(k.detail || {})), A(h.dom, "ashlar-api-queue:failed", (k) => {
      var E;
      return h._reportError("queue-failed", ((E = k == null ? void 0 : k.detail) == null ? void 0 : E.error) || new Error("Queue failed"), (k == null ? void 0 : k.detail) || null);
    }), A(h.dom, "ashlar-data-store:initialized", (k) => {
      var w;
      const E = h.findChildren();
      E.store && !E.store.initializationError && E.connector && !h._noAutosync(E) && !E.store.isSyncing && (!((w = k.detail) != null && w.hasCache) || h._isStale(E)) && q(E.storeEl, "ashlar-data-store:request-force-sync");
    });
    const y = () => {
      const k = h.findChildren();
      k.store && !k.store.initializationError && k.connector && !h._noAutosync(k) && k.store.isInitialized && !k.store.isSyncing && q(k.storeEl, "ashlar-data-store:request-force-sync");
    };
    A(h.dom, "ashlar-websocket-connector:connected", y), A(document, "submit", (k) => h._onFormSubmit(k));
    const v = (k, E, w) => {
      var C;
      h._owns(k.target.getAttribute(w)) && h._serveElement(k.target, E, E === "stat" ? { filters: ((C = k.detail) == null ? void 0 : C.filters) || null } : E === "options" ? null : ao(k.detail || {}), null);
    };
    A(document, "ashlar-table:request-data", (k) => v(k, "table", "data-ashlar-table-source")), A(document, "ashlar-list:request-data", (k) => v(k, "list", "data-ashlar-list-source")), A(document, "ashlar-chart:request-data", (k) => v(k, "chart", "data-ashlar-chart-source")), A(document, "ashlar-options:request-data", (k) => v(k, "options", "data-ashlar-options")), A(document, "ashlar-stat:request-count", (k) => v(k, "stat", "data-ashlar-stat"));
    const S = (k) => {
      h._mutationReceipts.resolve(k.detail), h._refreshAll(null, !1);
    }, L = (k) => {
      h._mutationReceipts.resolve(k.detail), h._deliverWrites();
    };
    A(h.dom, "ashlar-data-store:ready", S), A(h.dom, "ashlar-data-store:created", L), A(h.dom, "ashlar-data-store:updated", L), A(h.dom, "ashlar-data-store:deleted", L), A(h.dom, "ashlar-data-store:mutation-error", (k) => h._mutationReceipts.reject(k.detail)), A(h.dom, "ashlar-data-store:synced", (k) => {
      var E;
      (E = k.detail) != null && E.changed && h._refreshAll(k.detail.meta, !1);
    }), A(h.dom, "ashlar-search:change", (k) => {
      var w;
      k.preventDefault();
      const E = ((w = k.detail) == null ? void 0 : w.term) != null ? k.detail.term : "";
      E !== (h.dom.getAttribute(a) || "") && h.dom.setAttribute(a, E);
    }), A(h.dom, "ashlar-filter:change", (k) => {
      var P;
      k.preventDefault();
      const E = (P = k.detail) == null ? void 0 : P.key;
      if (!E) return;
      const w = (k.detail.values || []).slice(), C = h._currentQuery().filters, R = C[E];
      if (R ? R.length === w.length && R.every((U, z) => U === w[z]) : !w.length) return;
      w.length ? C[E] = w : delete C[E];
      const D = new URLSearchParams();
      Object.keys(C).forEach((U) => C[U].forEach((z) => D.append(U, z)));
      const F = D.toString();
      F ? h.dom.setAttribute(o, F) : h.dom.removeAttribute(o);
    }), A(h.dom, "ashlar-sort:change", (k) => {
      var D, F;
      k.preventDefault();
      const E = (D = k.detail) == null ? void 0 : D.field, w = (F = k.detail) == null ? void 0 : F.direction, C = E && w && w !== "none" ? { field: E, direction: w } : null, R = h._currentQuery().sort;
      !R && !C || R && C && R.field === C.field && R.direction === C.direction || (C ? (h.dom.setAttribute(d, C.field), h.dom.setAttribute(i, C.direction)) : (h.dom.removeAttribute(d), h.dom.removeAttribute(i)));
    });
    const I = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), M = h.findChildren().connectorEl;
    if (M) {
      const k = f(M);
      I.add(k), A(h.dom, k + ":connected", y);
    }
    const N = () => {
      const k = h.findChildren().store;
      (!k || k.initializationError) && h._refreshAll(null, !1);
    };
    I.forEach((k) => {
      A(h.dom, k + ":fetched", (E) => h._reconcileServerFetch(E.detail).catch((w) => {
        var R;
        const C = (R = E.detail) == null ? void 0 : R.meta;
        if (C != null && C.kind) {
          if (!h._currentRead(C)) return;
          p(C);
        }
        h._reportError("connector-fetch", w, C);
      })), A(h.dom, k + ":created", (E) => h._reconcileServerMutation("create", E.detail)), A(h.dom, k + ":updated", (E) => h._reconcileServerMutation("update", E.detail)), A(h.dom, k + ":deleted", (E) => h._reconcileServerMutation("ack", E.detail)), A(h.dom, k + ":bulk-deleted", (E) => h._reconcileServerMutation("ack", E.detail)), A(h.dom, k + ":created", N), A(h.dom, k + ":updated", N), A(h.dom, k + ":deleted", N), A(h.dom, k + ":bulk-deleted", N), A(h.dom, k + ":error", (E) => h._reconcileServerMutation("error", E.detail));
    });
  }
  g.prototype._onQueueSend = function(h) {
    this.refreshMapper();
    const _ = this.findChildren();
    if (!_.connector || !_.queue) return;
    const A = h.meta || {}, T = f(_.connectorEl), x = h.idempotencyKey || h.entryId, y = {
      create: () => q(_.connectorEl, T + ":request-create", { data: h.payload, url: A.action || null, idempotencyKey: x, meta: { entryId: h.entryId, queued: !0, op: "create", tempId: A.tempId } }),
      update: () => q(_.connectorEl, T + ":request-update", { id: h.targetId, data: h.payload, expected_version: h.expectedVersion, url: A.action || null, idempotencyKey: x, meta: { entryId: h.entryId, queued: !0, op: "update", id: h.targetId } }),
      delete: () => q(_.connectorEl, T + ":request-delete", { id: h.targetId, idempotencyKey: x, meta: { entryId: h.entryId, queued: !0, op: "delete", id: h.targetId } }),
      "bulk-delete": () => {
        var v;
        return q(_.connectorEl, T + ":request-bulk-delete", { ids: ((v = h.payload) == null ? void 0 : v.ids) || [], idempotencyKey: x, meta: { entryId: h.entryId, queued: !0, op: "bulk-delete", bulkKey: A.bulkKey } });
      }
    };
    y[h.op] && y[h.op]();
  }, g.prototype._onFormSubmit = function(h) {
    const _ = h.target;
    if (h.defaultPrevented) return;
    const A = _.hasAttribute(n) ? _.getAttribute(n) : null;
    if (A === null || (A ? !this._owns(A) : _.closest("[" + t + "]") !== this.dom)) return;
    const T = Br(_);
    if (T !== "POST" && T !== "PUT" && T !== "PATCH") return;
    h.preventDefault();
    const x = Nn(_);
    delete x._method, delete x._token;
    const y = x.id, v = x.expected_version, S = _.getAttribute("action") || "", L = this.findChildren();
    delete x.id, delete x.expected_version, T === "POST" ? this._fanOutCreate(L, x, S) : this._fanOutUpdate(L, y, x, v, S);
  };
  function p({ targetEl: h, kind: _, offset: A, queryGen: T }) {
    _ !== "table" && _ !== "list" && _ !== "chart" || (A != null && q(h, "ashlar-" + _ + ":page-failed", { offset: A, queryGen: T }), q(h, "ashlar-" + _ + ":set-loading", { loading: !1, queryGen: T }));
  }
  g.prototype._reconcileServerFetch = async function(h) {
    if (!h) return;
    const _ = h.meta || {}, A = this.findChildren(), T = h.data;
    if (_.kind && !this._currentRead(_)) return;
    this.refreshMapper();
    const x = Array.isArray(T) ? T : (T == null ? void 0 : T.data) || [];
    if (!Array.isArray(x)) return;
    const y = Array.isArray(T == null ? void 0 : T.deleted) ? T.deleted : [], v = Array.isArray(T) ? Math.floor(Date.now() / 1e3) : (T == null ? void 0 : T.synced_at) ?? (T == null ? void 0 : T.since) ?? Math.floor(Date.now() / 1e3), S = x.map((E) => this.mapper.ingress(E)), L = !A.store || A.store.initializationError;
    if (L && !_.kind) return;
    if (!_.kind) return q(A.storeEl, "ashlar-data-store:request-apply-sync", {
      records: S,
      deletedIds: y,
      syncedAt: v,
      meta: { total: h.total, filtered: h.filtered }
    });
    const { targetEl: I, kind: M } = _;
    let N = S;
    L || q(A.storeEl, "ashlar-data-store:request-apply-query", {
      records: S,
      meta: { total: h.total },
      respondWith: (E) => {
        N = E;
      }
    });
    const k = await N;
    if (this._currentRead(_))
      if (M === "table" || M === "list" || M === "chart")
        this._deliverRows({ ..._, offset: h.offset ?? _.offset }, k, h.total ?? k.length, h.filtered ?? k.length);
      else if (M === "options") {
        const E = L ? k : (await A.store.getAll({})).data;
        this._currentRead(_) && q(I, "ashlar-options:set-data", { data: E });
      } else M === "stat" && q(I, "ashlar-stat:set-count", { count: h.filtered ?? h.total ?? S.length });
  }, g.prototype._reconcileServerMutation = function(h, _) {
    var x;
    if (!_) return;
    const A = this.findChildren(), T = _.meta || {};
    if (h === "create") {
      if (!_.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), T);
      const y = this.mapper.ingress(_.record);
      (A.storeEl ? this._requestStoreMutation(A, "update", { id: T.tempId, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && T.queued && A.queue && q(A.queueEl, "ashlar-api-queue:resolve-create", { entryId: T.entryId, oldKey: T.tempId, newId: y.id });
      }).catch((v) => this._reportError("create-reconcile", v, T));
    } else if (h === "update") {
      const y = _.record ? this.mapper.ingress(_.record) : null;
      (A.storeEl && y ? this._requestStoreMutation(A, "update", { id: T.id, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && T.queued && A.queue && q(A.queueEl, "ashlar-api-queue:ack", { entryId: T.entryId });
      }).catch((v) => this._reportError("update-reconcile", v, T));
    } else if (h === "ack")
      T.queued && A.queue && q(A.queueEl, "ashlar-api-queue:ack", { entryId: T.entryId });
    else if (h === "error") {
      const y = _.status || ((x = _.error) == null ? void 0 : x.status) || 0;
      if (T.kind)
        return this._currentRead(T) ? (p(T), this._reportError("connector-error", _.error || _, T)) : void 0;
      T.queued && A.queue && q(A.queueEl, "ashlar-api-queue:nack", { entryId: T.entryId, reason: y === 401 || y === 419 ? "auth" : y === 0 || y >= 500 ? "retry" : "drop" }), A.storeEl && (q(A.storeEl, "ashlar-data-store:request-sync-failed", { error: _.error || _, status: y }), T.queued || (T.op === "update" && T.snapshot ? q(A.storeEl, "ashlar-data-store:request-update", { id: T.id, data: T.snapshot }) : T.op === "create" && T.tempId ? q(A.storeEl, "ashlar-data-store:request-delete", { id: T.tempId }) : T.op === "delete" && T.snapshot && q(A.storeEl, "ashlar-data-store:request-create", { tempId: T.id, data: T.snapshot }))), this._reportError("connector-error", _.error || _, T);
    }
  }, g.prototype.destroy = function() {
    var h;
    if (this.dom[e]) {
      for (this._destroyed = !0; (h = this._unsubs) != null && h.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function b(h, _) {
    const A = h[e];
    if (A) {
      if (_ === "data-ashlar-data-coordinator-mapper") A.refreshMapper();
      else if (_ === a || _ === o || _ === d || _ === i) {
        if (_ === a) {
          const T = h.getAttribute(a) || "";
          h.hasAttribute("data-ashlar-search") && h.getAttribute("data-ashlar-search") !== T && h.setAttribute("data-ashlar-search", T);
        }
        A._queueQueryRefresh();
      }
    }
  }
  const m = V(t, e, g, "ashlar-data-coordinator", {
    attributes: l
  });
  m.init = m;
})();
const lo = "ashlar_api_queue", co = 2, it = "outbox", ht = "_queue_meta";
function mt(t, e) {
  return t.error || new Error(e);
}
function $t(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function qr(t) {
  return "seq:" + t;
}
function Le(t) {
  return "paused:" + t;
}
function Dr(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function uo(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function ho(t, e, n, a) {
  const o = /* @__PURE__ */ new Map(), d = [], i = [];
  for (const l of t || [])
    o.has(l.chainKey) || o.set(l.chainKey, []), o.get(l.chainKey).push(l);
  return o.forEach((l, s) => {
    l.sort((c, f) => c.seq - f.seq);
    const r = l[0];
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
function fo(t, e, n, a, o) {
  const d = [], i = [];
  for (const l of t || []) {
    if (l.entryId === e) {
      i.push(l.entryId);
      continue;
    }
    l.chainKey === n && (l.chainKey = a, l.targetId === n && (l.targetId = a), l.meta && l.meta.id === n && (l.meta.id = a), l.meta && typeof l.meta.action == "string" && (l.meta.action = uo(l.meta.action, n, a)), l.updatedAt = o, d.push(l));
  }
  return { changed: d, deleted: i };
}
class po {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || lo, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, co);
      a.onupgradeneeded = (o) => {
        const d = o.target.result;
        let i;
        d.objectStoreNames.contains(it) ? i = o.target.transaction.objectStore(it) : i = d.createObjectStore(it, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), d.objectStoreNames.contains(ht) || d.createObjectStore(ht, { keyPath: "key" });
      }, a.onerror = () => n(mt(a, "Queue database open failed")), a.onsuccess = (o) => {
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
      a.onsuccess = () => e(), a.onerror = () => n(mt(a, "Queue database delete failed")), a.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(it, "readonly").objectStore(it).index("by_scope_seq").getAll($t(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => o(mt(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((o, d) => {
      const i = a.transaction([ht, it], "readwrite"), l = i.objectStore(ht), s = i.objectStore(it), r = qr(e);
      let c = null;
      const f = (u) => {
        const p = u + 1;
        c = {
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
        }, l.put({ key: r, value: p }), s.put(c);
      }, g = l.get(r);
      g.onerror = () => d(mt(g, "Queue sequence read failed")), g.onsuccess = () => {
        const u = g.result;
        if (u && typeof u.value == "number") {
          f(u.value);
          return;
        }
        const p = s.index("by_scope_seq").getAll($t(this.keyRange, e));
        p.onerror = () => d(mt(p, "Queue sequence migration failed")), p.onsuccess = () => {
          const b = (p.result || []).reduce((m, h) => Math.max(m, h.seq || 0), 0);
          f(b);
        };
      }, i.oncomplete = () => o(c), i.onerror = () => d(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => d(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((o) => o ? new Promise((d, i) => {
      const l = o.transaction(it, "readwrite"), s = l.objectStore(it), r = s.index("by_scope_seq").getAll($t(this.keyRange, e)), c = this.now();
      let f = { entries: [], wakeups: [] };
      r.onerror = () => i(mt(r, "Queue claim read failed")), r.onsuccess = () => {
        f = ho(r.result || [], n, a, c);
        for (const g of f.entries) s.put(g);
      }, l.oncomplete = () => d(f), l.onerror = () => i(l.error || new Error("Queue claim transaction failed")), l.onabort = () => i(l.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, o) => (o.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, o) {
    o = o || {};
    const d = o.maxAttempts || 8, i = o.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((l) => l ? new Promise((s, r) => {
      const c = l.transaction([it, ht], "readwrite"), f = c.objectStore(it), g = c.objectStore(ht), u = f.get(n);
      let p = null;
      u.onerror = () => r(mt(u, "Queue nack read failed")), u.onsuccess = () => {
        const b = u.result;
        if (!(!b || b.scope !== e)) {
          if (a === "drop") {
            f.delete(b.entryId), p = { status: "dropped", entry: b };
            return;
          }
          if (Dr(b), b.updatedAt = this.now(), a === "auth") {
            b.status = "pending", f.put(b), g.put({ key: Le(e), value: "auth" }), p = { status: "auth", entry: b };
            return;
          }
          if (a === "retry") {
            if (b.attempts = (b.attempts || 0) + 1, b.attempts >= d) {
              b.status = "failed", b.nextAttemptAt = 0, f.put(b), p = { status: "failed", entry: b };
              return;
            }
            const m = i[Math.min(b.attempts - 1, i.length - 1)];
            b.status = "pending", b.nextAttemptAt = this.now() + m, f.put(b), p = { status: "retry", entry: b, delay: m };
          }
        }
      }, c.oncomplete = () => s(p), c.onerror = () => r(c.error || new Error("Queue nack transaction failed")), c.onabort = () => r(c.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, o) {
    return this._remapTransaction(e, n, a, o);
  }
  _remapTransaction(e, n, a, o) {
    return this.open().then((d) => d ? new Promise((i, l) => {
      const s = d.transaction(it, "readwrite"), r = s.objectStore(it), c = r.index("by_scope_seq").getAll($t(this.keyRange, e));
      let f = { changed: [], deleted: [] };
      c.onerror = () => l(mt(c, "Queue remap read failed")), c.onsuccess = () => {
        f = fo(c.result || [], n, a, o, this.now());
        for (const g of f.deleted) r.delete(g);
        for (const g of f.changed) r.put(g);
      }, s.oncomplete = () => i(f.changed), s.onerror = () => l(s.error || new Error("Queue remap transaction failed")), s.onabort = () => l(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const d = n.transaction(it, "readwrite"), i = d.objectStore(it), l = i.index("by_scope_seq").getAll($t(this.keyRange, e));
      let s = 0;
      l.onerror = () => o(mt(l, "Queue failed-entry read failed")), l.onsuccess = () => {
        for (const r of l.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), Dr(r), i.put(r), s++);
      }, d.oncomplete = () => a(s), d.onerror = () => o(d.error || new Error("Queue failed-entry reset failed")), d.onabort = () => o(d.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(ht, "readonly").objectStore(ht).get(Le(e));
      i.onsuccess = () => {
        const l = i.result ? i.result.value : !1;
        a(l || !1);
      }, i.onerror = () => o(mt(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((o, d) => {
          const i = a.transaction(ht, "readwrite"), l = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(ht).put({ key: Le(e), value: l }), i.oncomplete = () => o(), i.onerror = () => d(i.error || new Error("Queue pause-state write failed")), i.onabort = () => d(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, o) => {
          const d = n.transaction([it, ht], "readwrite"), l = d.objectStore(it).index("by_scope_seq").openCursor($t(this.keyRange, e));
          l.onsuccess = (s) => {
            const r = s.target.result;
            r && (r.delete(), r.continue());
          }, l.onerror = () => o(mt(l, "Queue clear failed")), d.objectStore(ht).delete(qr(e)), d.objectStore(ht).delete(Le(e)), d.oncomplete = () => a(), d.onerror = () => o(d.error || new Error("Queue clear transaction failed")), d.onabort = () => o(d.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((o) => o ? new Promise((d, i) => {
      const l = o.transaction(it, "readwrite"), s = l.objectStore(it), r = s.get(n);
      let c = null;
      r.onerror = () => i(mt(r, "Queue entry read failed")), r.onsuccess = () => {
        const f = r.result;
        !f || f.scope !== e || (c = a(f, s));
      }, l.oncomplete = () => d(c), l.onerror = () => i(l.error || new Error("Queue entry transaction failed")), l.onabort = () => i(l.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, o = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(r) {
    const c = r[e];
    c && c._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: d, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, l = new po({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: yt
  });
  function s(r) {
    this.dom = r, r[e] = this;
    const c = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (c ? c.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = yt(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const f = this;
    return l.open().then((g) => g ? l.getPaused(f.scope) : (j("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((g) => {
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
    return l.allForScope(r.scope).then((c) => (q(r.dom, "ashlar-api-queue:pending-count", { count: c.length, scope: r.scope }), c.length === 0 && q(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), c));
  }, s.prototype._clearTimer = function(r) {
    const c = this._timers.get(r);
    c && (clearTimeout(c), this._timers.delete(r));
  }, s.prototype._scheduleTimer = function(r, c) {
    const f = Math.max(0, c), g = this._timers.get(r);
    g && clearTimeout(g);
    const u = this, p = setTimeout(() => {
      u._timers.delete(r), u._drain();
    }, f);
    this._timers.set(r, p);
  }, s.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = l.claimReady(r.scope, r._workerId, o).then((c) => {
      for (const f of c.wakeups)
        r._scheduleTimer(f.chainKey, f.at - Date.now());
      for (const f of c.entries)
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
    }).catch((c) => {
      console.error("[ashlar-api-queue] Drain failed:", c), q(r.dom, "ashlar-api-queue:error", { operation: "drain", error: c });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, s.prototype._onEnqueue = function(r) {
    const c = this;
    return l.enqueue(c.scope, r.detail || {}).then((f) => {
      if (f)
        return c._emitPendingCount().then((g) => (q(c.dom, "ashlar-api-queue:enqueued", {
          entryId: f.entryId,
          chainKey: f.chainKey,
          count: g.length
        }), c._drain()));
    }).catch((f) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "enqueue", error: f });
    });
  }, s.prototype._onAck = function(r) {
    const c = this, f = r.detail || {};
    return l.ack(c.scope, f.entryId).then(() => c._emitPendingCount()).then(() => c._drain()).catch((g) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "ack", entryId: f.entryId, error: g });
    });
  }, s.prototype._onNack = function(r) {
    const c = this, f = r.detail || {};
    return l.nack(c.scope, f.entryId, f.reason, {
      maxAttempts: a,
      backoff: n
    }).then((g) => {
      if (g)
        return g.status === "failed" ? q(c.dom, "ashlar-api-queue:failed", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey,
          attempts: g.entry.attempts
        }) : g.status === "retry" ? c._scheduleTimer(g.entry.chainKey, g.delay) : g.status === "auth" && (c._paused = !0, q(c.dom, "ashlar-api-queue:paused", { reason: "auth" }), q(c.dom, "ashlar-api-queue:auth-required", {
          entryId: g.entry.entryId,
          chainKey: g.entry.chainKey
        })), c._emitPendingCount().then(() => {
          if (g.status === "dropped") return c._drain();
        });
    }).catch((g) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "nack", entryId: f.entryId, error: g });
    });
  }, s.prototype._onRemap = function(r) {
    const c = this, f = r.detail || {};
    return l.remap(c.scope, f.oldKey, f.newId).catch((g) => {
      q(c.dom, "ashlar-api-queue:error", { operation: "remap", error: g });
    });
  }, s.prototype._onResolveCreate = function(r) {
    const c = this, f = r.detail || {};
    return l.resolveCreate(c.scope, f.entryId, f.oldKey, f.newId).then(() => c._emitPendingCount()).then(() => c._drain()).catch((g) => {
      q(c.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: f.entryId,
        error: g
      });
    });
  }, s.prototype._onResume = function() {
    const r = this;
    return l.setPaused(r.scope, !1).then(() => (r._paused = !1, q(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "resume", error: c });
    });
  }, s.prototype._onPause = function() {
    const r = this;
    return l.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, q(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "pause", error: c });
    });
  }, s.prototype._onDrain = function() {
    const r = this;
    return l.resetFailed(r.scope).then(() => {
      const c = r._drainPromise;
      return c ? c.then(() => r._drain()) : r._drain();
    }).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: c });
    });
  }, s.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((c) => clearTimeout(c)), r._timers.clear(), l.clear(r.scope).then(() => {
      r._paused = !1, q(r.dom, "ashlar-api-queue:pending-count", { count: 0, scope: r.scope }), q(r.dom, "ashlar-api-queue:drained", { scope: r.scope });
    }).catch((c) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "clear", error: c });
    });
  }, s.prototype._bindEvents = function() {
    const r = this;
    r._handlers = {
      enqueue: (c) => r._onEnqueue(c),
      ack: (c) => r._onAck(c),
      nack: (c) => r._onNack(c),
      remap: (c) => r._onRemap(c),
      resolveCreate: (c) => r._onResolveCreate(c),
      resume: () => r._onResume(),
      pause: () => r._onPause(),
      drain: () => r._onDrain(),
      clear: () => r._onClear()
    }, r.dom.addEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.addEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.addEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.addEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.addEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.addEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.addEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.addEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.addEventListener("ashlar-api-queue:request-clear", r._handlers.clear);
  }, s.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const r = this;
    r.dom.removeEventListener("ashlar-api-queue:request-enqueue", r._handlers.enqueue), r.dom.removeEventListener("ashlar-api-queue:ack", r._handlers.ack), r.dom.removeEventListener("ashlar-api-queue:nack", r._handlers.nack), r.dom.removeEventListener("ashlar-api-queue:request-remap", r._handlers.remap), r.dom.removeEventListener("ashlar-api-queue:resolve-create", r._handlers.resolveCreate), r.dom.removeEventListener("ashlar-api-queue:request-resume", r._handlers.resume), r.dom.removeEventListener("ashlar-api-queue:request-pause", r._handlers.pause), r.dom.removeEventListener("ashlar-api-queue:request-drain", r._handlers.drain), r.dom.removeEventListener("ashlar-api-queue:request-clear", r._handlers.clear), window.removeEventListener("online", r._onlineHandler), r._timers.forEach((c) => clearTimeout(c)), r._timers.clear(), delete r.dom[e];
  }, V(t, e, s, "ashlar-api-queue", {
    attributes: i
  });
})();
function Qa(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Qt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function mo(t, e, n) {
  const a = Qa(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
}
function go(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function _o(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function yo(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", o = e.yField || "value", d = e.includeZero !== !1, i = mo(e.padding, n.width, n.height), l = Array.isArray(t) ? t : [], s = [];
  for (let T = 0; T < l.length; T++) {
    const x = l[T] || {}, y = Qa(x[o]);
    y !== null && s.push({
      record: x,
      sourceIndex: T,
      label: x[a] == null ? String(T + 1) : String(x[a]),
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
  let r = s[0].value, c = s[0].value;
  for (let T = 1; T < s.length; T++)
    s[T].value < r && (r = s[T].value), s[T].value > c && (c = s[T].value);
  let f = r, g = c;
  d && (f = Math.min(0, f), g = Math.max(0, g)), f === g && (g === 0 ? g = 1 : g > 0 ? f = 0 : g = 0);
  const u = Math.max(1, n.width - i * 2), p = Math.max(1, n.height - i * 2), b = g - f, m = n.y + n.height - i - (0 - f) / b * p, h = [];
  for (let T = 0; T < s.length; T++) {
    const x = s[T], y = s.length === 1 ? 0.5 : T / (s.length - 1), v = n.x + i + y * u, S = n.y + n.height - i - (x.value - f) / b * p;
    h.push({
      record: x.record,
      sourceIndex: x.sourceIndex,
      label: x.label,
      value: x.value,
      x: v,
      y: S,
      pointString: Qt(v) + "," + Qt(S)
    });
  }
  const _ = h.map((T) => T.pointString).join(" ");
  let A = "";
  if (h.length > 0) {
    const T = h[0], x = h[h.length - 1], y = Qt(T.x) + "," + Qt(m), v = Qt(x.x) + "," + Qt(m);
    A = y + " " + _ + " " + v;
  }
  return {
    points: h,
    linePoints: _,
    areaPoints: A,
    count: h.length,
    min: r,
    max: c,
    domainMin: f,
    domainMax: g,
    baselineY: m
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const c = r[e];
    c && c.requestData();
  }
  function o(r) {
    const c = r[e];
    c && c._render();
  }
  const d = {
    "data-ashlar-chart": { prop: "name", type: "string", read: Z, fallback: "", effect: o, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: o, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: o, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: o, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: o, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: o, description: "Forces Y axis scale to start at zero" }
  }, i = et(d);
  function l(r, c) {
    r && (r.textContent = c);
  }
  function s(r) {
    this.dom = r, tt(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const c = this;
    return this._onSetData = function(f) {
      const g = f.detail || {};
      c._data = Array.isArray(g.data) ? g.data : [], c.isLoaded = !0, c._setLoading(!1), c._render();
    }, this._onSetLoading = function(f) {
      c._setLoading(!!(f.detail && f.detail.loading));
    }, this._onRefresh = function() {
      c.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), c = r === null ? NaN : Number(r), f = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(c) && c >= 0 ? c : 16,
      type: f === "area" || f === "polygon" ? "area" : "line",
      viewBox: this.plot && go(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, s.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const c = this.name + "-label", f = '[data-ashlar-template="' + c + '"]';
    if (!this.dom.querySelector(f) && !document.querySelector(f)) return;
    const g = lt(this.dom, c, "ashlar-chart");
    if (!g) return;
    const u = nt(this.dom);
    for (const p of r.points) {
      const b = g.cloneNode(!0);
      Bn(b, {
        label: p.label,
        value: ot(p.value, u)
      }), this.labels.appendChild(b);
    }
  }, s.prototype._render = function() {
    const r = this._readOptions(), c = yo(this._data, r);
    this.model = c, this.line && (this.line.setAttribute("points", c.linePoints), this.line.toggleAttribute("hidden", c.count === 0)), this.area && (this.area.setAttribute("points", c.areaPoints), this.area.toggleAttribute("hidden", c.count === 0 || r.type !== "area"));
    const f = c.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", f), this.empty && this.empty.toggleAttribute("hidden", !f);
    const g = nt(this.dom);
    l(this.minimum, ot(c.min, g)), l(this.maximum, ot(c.max, g)), l(this.count, ot(c.count, g)), this._renderLabels(c), q(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: c.count,
      min: c.min,
      max: c.max
    });
  }, s.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, q(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: _o(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, V(t, e, s, "ashlar-chart", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: Z, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: Z, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: Z, fallback: "name", description: "Field name used for option visible label text" }
  }, a = et(n);
  function o(d) {
    this.dom = d, tt(this, d, a);
    const i = this;
    return this._onSetData = function(l) {
      l.detail && i._rebuild(l.detail.data || []);
    }, d.addEventListener("ashlar-options:set-data", this._onSetData), q(d, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  o.prototype._rebuild = function(d) {
    const i = this.dom, l = this._valueField, s = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, c = i.querySelectorAll("option");
    for (let g = c.length - 1; g >= 0; g--)
      c[g].value !== "" && i.removeChild(c[g]);
    for (let g = 0; g < d.length; g++) {
      const u = d[g], p = document.createElement("option");
      p.value = String(u[l]), p.textContent = u[s] != null ? u[s] : "", i.appendChild(p);
    }
    const f = i.options;
    for (let g = 0; g < f.length; g++)
      if (f[g].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, V(t, e, o, "ashlar-options", {
    attributes: n
  });
})();
function bo(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const o = {};
  return o[n] = [a], o;
}
function wo(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: Z, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: Z, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, a = et(n);
  function o(d) {
    return this.dom = d, tt(this, d, a), this._onSetCount = function(i) {
      d.textContent = wo(i.detail && i.detail.count), d.classList.remove("is-loading");
    }, d.addEventListener("ashlar-stat:set-count", this._onSetCount), q(d, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: bo(this._filterRaw)
    }), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, V(t, e, o, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  let d = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), l = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), s = "ashlar_icon:", r = "ashlar_icon:v", c = "1";
  function f() {
    try {
      if (localStorage.getItem(r) !== c) {
        for (let _ = localStorage.length - 1; _ >= 0; _--) {
          const A = localStorage.key(_);
          A && A.indexOf(s) === 0 && localStorage.removeItem(A);
        }
        localStorage.setItem(r, c);
      }
    } catch {
    }
  }
  f();
  function g() {
    return d || (d = document.getElementById(t), d || (d = document.createElementNS("http://www.w3.org/2000/svg", "svg"), d.id = t, d.setAttribute("hidden", ""), d.setAttribute("aria-hidden", "true"), d.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(d, document.body.firstChild))), d;
  }
  function u(_) {
    return _.indexOf(n) === 0 ? l + "/" + _.slice(n.length) + ".svg" : i + "/" + _.slice(e.length) + ".svg";
  }
  function p(_, A) {
    const T = A.match(/viewBox="([^"]+)"/), x = T ? T[1] : "0 0 24 24", y = A.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), v = y ? y[1].trim() : "", S = A.match(/<svg([^>]*)>/i), L = S ? S[1] : "", I = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    I.id = _, I.setAttribute("viewBox", x), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(M) {
      const N = L.match(new RegExp(M + '="([^"]*)"'));
      N && I.setAttribute(M, N[1]);
    }), I.innerHTML = v, g().querySelector("defs").appendChild(I);
  }
  function b(_) {
    if (a.has(_) || o.has(_)) return;
    if (_.indexOf(n) === 0 && !l) {
      j("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", _);
      return;
    }
    const A = _.slice(1);
    try {
      const x = localStorage.getItem(s + A);
      if (x) {
        p(A, x), a.add(_);
        return;
      }
    } catch {
    }
    o.add(_);
    const T = u(_);
    fetch(T).then(function(x) {
      if (!x.ok) throw new Error(x.status);
      return x.text();
    }).then(function(x) {
      p(A, x), a.add(_), o.delete(_);
      try {
        localStorage.setItem(s + A, x);
      } catch {
      }
    }).catch(function(x) {
      console.error("[ashlar-icon] Fetch failed for:", A, x), o.delete(_);
    });
  }
  function m(_) {
    const A = 'use[href^="' + e + '"], use[href^="' + n + '"]', T = _.querySelectorAll ? _.querySelectorAll(A) : [];
    if (_.matches && _.matches(A)) {
      const x = _.getAttribute("href");
      x && b(x);
    }
    Array.prototype.forEach.call(T, function(x) {
      const y = x.getAttribute("href");
      y && b(y);
    });
  }
  function h() {
    m(document), vt(function() {
      _e({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(_) {
          m(_);
        }
      }), Wt(["href"], function(_) {
        if ((_.tagName ? _.tagName.toLowerCase() : "") === "use") {
          const T = _.getAttribute("href");
          T && (T.indexOf(e) === 0 || T.indexOf(n) === 0) && b(T);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", h) : h();
})();
const Yn = /* @__PURE__ */ new Set([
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
  "data-ashlar-table-col-max",
  "data-ashlar-table-col-min",
  "data-ashlar-table-col-resize",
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
  "data-ashlar-table-resize",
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
  "data-ashlar-table-widths",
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
function vo(t, e) {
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
function Ao(t, e = Yn) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const o = Math.max(3, Math.floor(t.length * 0.4));
  for (const d of e) {
    if (Math.abs(t.length - d.length) > 3 || Math.abs(t.length - d.length) >= a) continue;
    const i = vo(t, d);
    i < a && (a = i, n = d);
  }
  return a <= o ? n : null;
}
function Xa(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Eo(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (i.attributes)
      for (let l = 0; l < i.attributes.length; l++) {
        const s = i.attributes[l];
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
          e.getElementById(r) || e.querySelector("#" + Xa(r)) || a.push({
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
function So(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (i.attributes)
      for (let l = 0; l < i.attributes.length; l++) {
        const s = i.attributes[l];
        if (s.name.startsWith("data-ashlar-") && (s.name.endsWith("-source") || s.name.endsWith("-store")) && s.name !== "data-ashlar-data-store") {
          const c = (s.value || "").trim();
          if (!c) {
            a.push({
              type: "store-empty",
              element: i,
              attribute: s.name,
              storeName: "",
              message: `[ashlar-debug] Empty store reference in <${i.tagName.toLowerCase()} ${s.name}="">.`
            });
            continue;
          }
          const f = Xa(c), g = e.querySelector(`[data-ashlar-data-store="${f}"], [data-ashlar-store="${f}"]`), u = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(c);
          !g && !u && a.push({
            type: "store-unresolved",
            element: i,
            attribute: s.name,
            storeName: c,
            message: `[ashlar-debug] Unresolved store reference: <${i.tagName.toLowerCase()} ${s.name}="${c}"> targets store "${c}", but no [data-ashlar-data-store="${c}"] exists in the document.`
          });
        }
      }
  }
  return a;
}
function To(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const o = /* @__PURE__ */ new Map();
  for (let d = 0; d < a.length; d++) {
    const i = a[d], l = (i.getAttribute("data-ashlar-data-store") || "").trim();
    l && (o.has(l) || o.set(l, []), o.get(l).push(i));
  }
  for (const [d, i] of o.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: d,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${d}". Store names must be unique across the document.`
    });
  return n;
}
function ko(t = typeof document < "u" ? document : null, e = Yn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let d = 0; d < o.length; d++) {
    const i = o[d];
    if (i.attributes)
      for (let l = 0; l < i.attributes.length; l++) {
        const s = i.attributes[l];
        if (!s.name.startsWith("data-ashlar-") || e.has(s.name)) continue;
        const r = Ao(s.name, e);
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
function Dn(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || Yn, a = Eo(t), o = So(t), d = To(t), i = ko(t, n), l = [
    ...a,
    ...o,
    ...d,
    ...i
  ];
  if (!e.silent)
    for (let s = 0; s < l.length; s++)
      console.warn(l[s].message);
  return {
    idIssues: a,
    storeIssues: o,
    uniquenessIssues: d,
    spellingIssues: i,
    total: l.length
  };
}
let fn = null;
function xe(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !Ke()) return;
  clearTimeout(fn);
  const a = () => {
    fn = setTimeout(() => {
      fn = null;
      const o = Dn(t);
      n && n(o);
    }, e);
  };
  if (Yr() > 0) return pt(a);
  a();
}
function Co(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Bt = [];
function Lo() {
  Bt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Bt.push(document.body);
}
function Ya(t) {
  if (t === window || t === document)
    return Bt.indexOf(document.body) !== -1;
  for (let e = 0; e < Bt.length; e++)
    if (Bt[e].contains(t)) return !0;
  return !1;
}
function xo(t, e, n, a) {
  Ya(n) && Co(t, e, n, a);
}
function On() {
  Lo(), Za(Bt.length > 0 ? xo : null, Bt.length > 0 ? Ya : null);
}
function Or() {
  On();
}
function Io() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, vt(function() {
    On(), Wt(["data-ashlar-debug"], On);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  Io();
  function a(d) {
    return this.dom = d, xe(d), Or(), this;
  }
  a.prototype.verify = function(d, i) {
    return Dn(d || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], Or();
  };
  const o = V(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (d) => xe(d),
    onSubtreeChange: (d) => xe(d)
  });
  o.verify = function(d, i) {
    return Dn(d || document, i);
  }, o.schedule = function(d, i, l) {
    return xe(d || document, i, l);
  };
})();
