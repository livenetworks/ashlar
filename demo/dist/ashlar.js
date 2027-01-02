function Br() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function We() {
  return Br() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
}
function wt(t) {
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
function K(t, ...e) {
  let n = null;
  for (let a = 0; a < e.length; a++)
    if (e[a] && e[a].nodeType === 1) {
      n = e[a];
      break;
    }
  wt(n) && console.warn(t, ...e);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {});
function ci(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function di(t) {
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
function $(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a);
  const o = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(o), o;
}
function Ur(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, q(t.dom, e, a);
}
function Gt(t, e) {
  const n = e == null ? void 0 : e.queryGen;
  return n == null ? !1 : !Number.isSafeInteger(n) || n < 0 ? !0 : t._windowed ? n !== t._cache.queryGen : n < t._queryGen ? !0 : (t._queryGen = n, !1);
}
function gt(t, e) {
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", function() {
      gt(t, e);
    }), K("[" + e + '] Script loaded before <body> — add "defer" to your <script> tag');
    return;
  }
  t();
}
function pt(t) {
  return !!(t.offsetWidth || t.offsetHeight || t.getClientRects().length);
}
function Ot(t) {
  return !!(!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || typeof t.button == "number" && t.button !== 0);
}
function ui(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function Mn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function hi(t, e) {
  return !t || !document.contains(t) || Mn(t) || e && typeof t[e] != "function" ? !1 : pt(t);
}
const fi = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), pi = /^(?:https?|mailto|tel):/i, mi = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, gi = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function Ke(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function je(t) {
  return !t || typeof t != "string" ? !1 : fi.has(t.trim().toLowerCase());
}
function Mt(t, e) {
  if (t == null) return !0;
  const n = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!n || !gi.test(n) || pi.test(n)) return !0;
  const a = e ? String(e).trim().toLowerCase() : "";
  return !!((a === "src" || a === "poster") && mi.test(n));
}
function Hr(t, e) {
  if (!t || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  if (!n) return !1;
  const a = n.trim();
  if (!a || !Mt(a, "href")) return !1;
  const o = e.getAttribute("target");
  if (o && o.trim().toLowerCase() !== "_self" || e.hasAttribute("download")) return !1;
  const u = a.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (/^(?:mailto|tel):/i.test(u) || a === "#" || a.startsWith("#")) return !1;
  const i = typeof window < "u" && window.location ? window.location : null;
  if (i && i.origin && i.origin !== "null")
    try {
      const d = new URL(a, i.href || i.origin);
      if (d.origin === "null" || d.protocol !== "http:" && d.protocol !== "https:" || d.origin !== i.origin) return !1;
    } catch {
      return !1;
    }
  else if (/^\/\//.test(u) || i && e.hostname && e.hostname !== i.hostname) return !1;
  return !0;
}
function vt(t) {
  return t.hasAttribute("value") ? t.getAttribute("value") : t.hasAttribute("data-ashlar-value") ? t.getAttribute("data-ashlar-value") : t.tagName === "TIME" && t.hasAttribute("datetime") ? t.getAttribute("datetime") : t.textContent.trim();
}
function dt(t, e, n) {
  if (e) {
    if (!t.has(e)) {
      const a = e.classList.contains("hidden");
      t.set(e, { hidden: e.getAttribute("hidden"), legacyHidden: a }), a && e.classList.remove("hidden");
    }
    e.hidden = n;
  }
}
function It(t, e) {
  const n = t.get(e);
  n && (n.hidden === null ? e.removeAttribute("hidden") : e.setAttribute("hidden", n.hidden), n.legacyHidden && e.classList.add("hidden"), t.delete(e));
}
function zr(t, e) {
  if (t === e) return 0;
  const n = t.compareDocumentPosition(e);
  return n & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : n & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
}
function Nn(t) {
  const e = t.querySelector("thead"), n = e ? e.querySelector("tr:last-child") : null;
  return n ? Array.from(n.querySelectorAll("th")) : [];
}
function Re(t, e) {
  if (!t) return;
  if (e == null || isNaN(e)) {
    t.removeAttribute("data-ashlar-value"), "value" in t && t.tagName === "DATA" && (t.value = ""), t.ashlarNumber ? t.ashlarNumber.value = NaN : t.textContent = "";
    return;
  }
  const n = String(e);
  t.setAttribute("data-ashlar-value", n), "value" in t && t.tagName === "DATA" && (t.value = n), t.ashlarNumber ? t.ashlarNumber.value = e : t.textContent = n;
}
function Wr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function Pn(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, o = {}, u = t.elements, i = {};
  if (n)
    for (let d = 0; d < u.length; d++) {
      const s = u[d];
      s.name && s.type === "checkbox" && !s.disabled && (i[s.name] = (i[s.name] || 0) + 1);
    }
  for (let d = 0; d < u.length; d++) {
    const s = u[d];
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
function Ie(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function Fn(t, e) {
  const n = t.elements, a = [], o = {};
  for (let u = 0; u < n.length; u++) {
    const i = n[u];
    i.name && i.type === "checkbox" && (o[i.name] = (o[i.name] || 0) + 1);
  }
  for (let u = 0; u < n.length; u++) {
    const i = n[u];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const d = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!d || !(d in e)) continue;
    const s = e[d];
    if (i.type === "checkbox") {
      if (Array.isArray(s))
        i.checked = s.indexOf(i.value) !== -1;
      else if (o[i.name] > 1) {
        const r = String(s).split(",").map(function(l) {
          return l.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = Ie(s);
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
function oe(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(o) {
      a ? a.call(this, o, (u) => e.set.call(this, u)) : e.set.call(this, o);
    },
    configurable: !0
  });
}
function _i(t) {
  return t.form !== void 0 ? t.form : t.closest ? t.closest("form") : null;
}
const Le = /* @__PURE__ */ new WeakMap(), er = /* @__PURE__ */ new WeakSet();
let fn = 0;
function Ze(t, e, n) {
  const a = Le.get(t);
  !a || _i(t) !== e || a.forEach(function(o) {
    o.queue(n);
  });
}
function yi(t) {
  const e = t.target;
  if (e) {
    if (Ze(e, e, t), e.elements)
      for (let n = 0; n < e.elements.length; n++) Ze(e.elements[n], e, t);
    if (fn > 0 && e.querySelectorAll) {
      const n = e.querySelectorAll("*");
      for (let a = 0; a < n.length; a++) Ze(n[a], e, t);
    }
  }
}
function he(t, e) {
  er.has(document) || (er.add(document), document.addEventListener("reset", yi, !0));
  const n = t.form === void 0;
  n && fn++;
  let a = [], o = null;
  function u() {
    clearTimeout(o), o = null, a = [];
  }
  function i() {
    const r = a.some(function(l) {
      return !l.defaultPrevented;
    });
    u(), r && t.isConnected && e();
  }
  const d = {
    queue: function(r) {
      a[a.length - 1] !== r && (a.push(r), o === null && (o = setTimeout(i, 0)));
    }
  };
  let s = Le.get(t);
  return s || (s = /* @__PURE__ */ new Set(), Le.set(t, s)), s.add(d), {
    cancel: u,
    dispose: function() {
      u(), s.delete(d) && (s.size || Le.delete(t), n && fn--);
    }
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = Ie, window.Ashlar.populateForm = Fn, window.Ashlar.serializeForm = Pn, window.Ashlar.resolveFormMethod = Wr);
function Tt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Zt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function Kr(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const jr = {};
function bi(t, e) {
  jr[t] = e;
}
function wi(t) {
  return jr[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = bi, window.Ashlar.getDataMapper = wi);
function Z(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Yt() {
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
const Vr = {};
function Gr(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  Vr[n] = e;
}
function xt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return Vr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = Gr, window.Ashlar.getLocaleFallback = xt, window.Ashlar.ensureLocaleObserver = Yt);
function vi(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const d = t[i];
    let s = 0, r = a.length;
    for (; s < r; ) {
      const l = s + r >> 1;
      t[a[l]] < d ? s = l + 1 : r = l;
    }
    n[i] = s > 0 ? a[s - 1] : -1, a[s] = i;
  }
  const o = new Array(a.length);
  let u = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    o[i] = t[u], u = n[u];
  return o;
}
function Ai(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function _t(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const o = /* @__PURE__ */ new Map();
  for (let _ = 0; _ < e.length; _++) o.set(e[_], _);
  const u = [];
  let i = !0, d = !1;
  for (let _ = t.firstChild; _; _ = _.nextSibling) {
    const f = o.get(_);
    if (f === void 0) {
      d = !0;
      continue;
    }
    u.length && f < u[u.length - 1] && (i = !1), u.push(f);
  }
  if (d)
    if (!u.length)
      t.textContent = "";
    else
      for (let _ = t.firstChild; _; ) {
        const f = _.nextSibling;
        o.has(_) || t.removeChild(_), _ = f;
      }
  const s = new Uint8Array(e.length), r = i ? u : vi(u);
  for (let _ = 0; _ < r.length; _++) s[r[_]] = 1;
  let l = null, g = null, m = null;
  for (let _ = e.length - 1; _ >= 0; _--) {
    const f = e[_];
    if (f.parentNode !== t) {
      g || (g = document.createDocumentFragment()), g.insertBefore(f, g.firstChild), m = f;
      continue;
    }
    g && (t.insertBefore(g, l), g = null, l = m), !s[_] && f.nextSibling !== l && Ai(t, f, l), l = f;
  }
  g && t.insertBefore(g, l);
}
const nr = {}, be = /* @__PURE__ */ new Map();
function qe(t, e) {
  let n = be.has(t) ? be.get(t).deref() : void 0;
  return (!n || !n.isConnected || n.getAttribute("data-ashlar-template") !== t) && (n = document.querySelector('[data-ashlar-template="' + t + '"]'), n ? be.set(t, new WeakRef(n)) : be.delete(t)), n ? n.content.cloneNode(!0) : (K("[" + (e || "ashlar-core") + '] Template "' + t + '" not found'), null);
}
function it(t, e, n) {
  if (t) {
    const a = t.querySelector('[data-ashlar-template="' + e + '"]');
    if (a) return a.content.cloneNode(!0);
  }
  return qe(e, n);
}
const Bn = "[data-ashlar-fillable], [data-ashlar-render-key]";
function ee(t, e) {
  const n = e.parentElement, a = n ? n.closest(Bn) : null;
  return a !== null && a !== t && t.contains(a);
}
function $r(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function at(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(Bn) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let d = 0; d < a.length; d++) {
    const s = a[d], r = e[s.getAttribute("data-ashlar-field")];
    r === void 0 || n && ee(t, s) || $r(s, r);
  }
  const o = t.querySelectorAll("[data-ashlar-attr]");
  for (let d = 0; d < o.length; d++) {
    const s = o[d];
    if (n && ee(t, s)) continue;
    const r = s.getAttribute("data-ashlar-attr").split(",");
    for (let l = 0; l < r.length; l++) {
      const g = r[l].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim();
      if (Ke(m)) {
        K('[ashlar-core] Refusing to bind unsafe attribute "' + m + '" in data-ashlar-attr', s);
        continue;
      }
      const _ = e[g[1].trim()];
      if (_ !== void 0)
        if (_ === null)
          s.hasAttribute(m) && s.removeAttribute(m), m === "value" && "value" in s && s.value !== "" && (s.value = "");
        else {
          const f = String(_);
          if (je(m) && !Mt(f, m)) {
            K('[ashlar-core] Refusing unsafe URL for "' + m + '" in fill()', s), s.hasAttribute(m) && s.removeAttribute(m);
            continue;
          }
          s.getAttribute(m) !== f && (s.setAttribute(m, f), m === "value" && "value" in s && (s.value = f));
        }
    }
  }
  const u = t.querySelectorAll("[data-ashlar-show]");
  for (let d = 0; d < u.length; d++) {
    const s = u[d], r = s.getAttribute("data-ashlar-show");
    r in e && !(n && ee(t, s)) && s.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let d = 0; d < i.length; d++) {
    const s = i[d];
    if (n && ee(t, s)) continue;
    const r = s.getAttribute("data-ashlar-class").split(",");
    for (let l = 0; l < r.length; l++) {
      const g = r[l].trim().split(":");
      if (g.length !== 2) continue;
      const m = g[0].trim(), _ = g[1].trim();
      _ in e && s.classList.toggle(m, !!e[_]);
    }
  }
  return t;
}
function Ei(t, e) {
  t.matches && t.matches("[data-ashlar-form], [data-ashlar-fillable]") && (window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", t, e ?? null), t.dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 })));
  const n = t.querySelectorAll("[data-ashlar-form], [data-ashlar-fillable]");
  for (let a = 0; a < n.length; a++)
    window.Ashlar._debugSink && window.Ashlar._debugSink("event", "ashlar-fill", n[a], e ?? null), n[a].dispatchEvent(new CustomEvent("ashlar-fill", { detail: e ?? null, bubbles: !0 }));
  return t;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillBound || (window.Ashlar._fillBound = !0, document.addEventListener("ashlar-fill", function(t) {
  if (!(!t.target.matches || !t.target.matches("[data-ashlar-fillable]")))
    if (t.detail)
      at(t.target, t.detail);
    else {
      const e = t.target, n = e.querySelector(Bn) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let o = 0; o < a.length; o++)
        n && ee(e, a[o]) || $r(a[o], null);
    }
})));
function Un(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const u = n.currentNode;
    u.textContent.indexOf("{{") !== -1 && (u.textContent = u.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, d) {
        return e[d] != null ? e[d] : "";
      }
    ));
  }
  const a = function(u, i) {
    return e[i] != null ? e[i] : "";
  }, o = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && o.push(t);
  for (let u = 0; u < o.length; u++) {
    const i = o[u], d = Array.from(i.attributes);
    for (let s = 0; s < d.length; s++) {
      const r = d[s];
      if (r.value.indexOf("{{") !== -1) {
        if (Ke(r.name)) {
          K('[ashlar-core] Refusing to interpolate unsafe attribute "' + r.name + '" in fillTemplate()', i);
          continue;
        }
        const l = r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a);
        if (je(r.name) && !Mt(l, r.name)) {
          K('[ashlar-core] Refusing unsafe URL for "' + r.name + '" in fillTemplate()', i), i.removeAttribute(r.name);
          continue;
        }
        i.setAttribute(r.name, l);
      }
    }
  }
  return t;
}
const Si = /\{\{\s*(\w+)\s*\}\}/g;
function rr(t, e) {
  return t.replace(Si, function(n, a) {
    const o = e[a];
    return o ?? "";
  });
}
function Qr(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const u = n.currentNode;
    if (u.nodeValue.indexOf("{{") === -1) continue;
    const i = u.parentNode;
    e.push({ node: u, el: i.childNodes.length === 1 ? i : null, raw: u.nodeValue, last: u.nodeValue });
  }
  const a = [], o = Array.from(t.querySelectorAll("*"));
  o.push(t);
  for (let u = 0; u < o.length; u++) {
    const i = o[u].attributes;
    for (let d = 0; d < i.length; d++)
      if (i[d].value.indexOf("{{") !== -1) {
        if (Ke(i[d].name)) {
          K('[ashlar-core] Refusing to compile unsafe attribute "' + i[d].name + '" in compileTokens()', o[u]);
          continue;
        }
        a.push({ el: o[u], name: i[d].name, raw: i[d].value, last: i[d].value });
      }
  }
  return { texts: e, attrs: a };
}
function Ti(t) {
  const e = t.attributes;
  for (let n = 0; n < e.length; n++)
    if (e[n].name.startsWith("data-ashlar-")) return !0;
  return !1;
}
function ki(t, e) {
  const n = t.el;
  if (n.firstChild === t.node && n.lastChild === t.node && !Ti(n)) {
    t.node.nodeValue = e;
    return;
  }
  n.textContent = e, n.firstChild && (t.node = n.firstChild);
}
function pn(t, e) {
  const n = t.texts;
  for (let o = 0; o < n.length; o++) {
    const u = n[o], i = rr(u.raw, e);
    i !== u.last && (u.last = i, u.el ? ki(u, i) : u.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let o = 0; o < a.length; o++) {
    const u = a[o], i = rr(u.raw, e);
    if (je(u.name) && !Mt(i, u.name)) {
      u.last !== nr && K('[ashlar-core] Refusing unsafe URL for "' + u.name + '" in applyTokens()', u.el), u.last = nr, u.el.hasAttribute(u.name) && u.el.removeAttribute(u.name);
      continue;
    }
    i !== u.last && (u.last = i, u.el.setAttribute(u.name, i), u.name === "value" && "value" in u.el && (u.el.value = i));
  }
}
function De(t, e, n, a, o) {
  const u = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const r = n[s];
    r !== null && (u.has(r) ? i.add(r) : u.add(r));
  }
  if (!i.size || !wt(a)) return;
  const d = o ? o + ' "' + e + '"' : '"' + e + '"';
  K(
    "[" + (t || "ashlar-core") + "] " + d + ": duplicate keys " + Array.from(i).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    a
  );
}
const ar = "data-ashlar-render-key", ir = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function sr(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const o = t.slice(n, a), u = e.toLowerCase();
  ir.lastIndex = 0;
  let i;
  for (; (i = ir.exec(o)) !== null; )
    if (i[1].toLowerCase() === u) {
      const d = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return d !== "" ? d : null;
    }
  return null;
}
function le(t, e, n = !0) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && sr(t.html, e) || (n ? sr(t.html, "id") : null) : null : null;
}
function $t() {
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
function Ci(t, e, n, a, o, u) {
  const i = $t();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const l = r.nodeType === 1 ? r.getAttribute(ar) : null;
    l !== null && i.add(l, r);
  }
  const d = [], s = [];
  for (let r = 0; r < e.length; r++) {
    const l = e[r], g = String(a(l));
    d.push(g);
    let m = i.take(g);
    if (!m) {
      const _ = qe(n, u);
      if (!_ || (Un(_, l), m = _.firstElementChild, !m)) continue;
      m.setAttribute(ar, g);
    }
    o(m, l, r), s.push(m);
  }
  _t(t, s), De(u || "ashlar-core", n, d, t, "renderList");
}
function Hn(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let o = 0; o < a.length; o++)
    n[a[o].getAttribute(e)] = a[o].textContent, a[o].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = Un, window.Ashlar.fill = at, window.Ashlar.ashlarFill = Ei, window.Ashlar.renderList = Ci);
function Q(t, e, n) {
  const a = t.getAttribute(e);
  return a === null ? n : a;
}
function Qt(t, e, n) {
  const a = parseInt(t.getAttribute(e), 10);
  return isNaN(a) ? n : a;
}
function Nt(t, e, n = !1) {
  const a = t.getAttribute(e);
  if (a === null) return !!n;
  const o = a.trim().toLowerCase();
  return !(o === "false" || o === "0");
}
function zn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const tn = /* @__PURE__ */ new Map();
function Xr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (tn.has(n)) return tn.get(n);
  const a = new Set(t || []), o = function(u, i) {
    const d = u.getAttribute(i);
    return d !== null && a.has(d) ? d : e;
  };
  return tn.set(n, o), o;
}
function Oe(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function Wn(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function Yr(t, e, n, a, o) {
  if (!t || e === null) return !0;
  const u = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const d = (s) => {
    o ? K(s, o) : K(s);
  };
  if (i === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (d(`[${u}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (d(`[${u}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return d(`[${u}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (d(`[${u}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (d(`[${u}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (d(`[${u}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return d(`[${u}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function Y(t, e, n) {
  for (const a in n) {
    const [o, u, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return o(e, u, i);
      },
      enumerable: !0,
      configurable: !0
    });
  }
  return t;
}
function J(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    if (!a || !a.prop) continue;
    let o = a.read;
    if (!o && a.type)
      switch (a.type) {
        case "enum":
          o = Xr(a.values, a.fallback);
          break;
        case "integer":
          o = Qt;
          break;
        case "float":
          o = Oe;
          break;
        case "boolean":
          o = Nt;
          break;
        case "list":
          o = zn;
          break;
        case "json":
          o = Wn;
          break;
        case "string":
        default:
          o = Q;
          break;
      }
    o || (o = Q), e[a.prop] = [o, n, a.fallback];
  }
  return e;
}
function Li(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
  }
  return Object.keys(e).length ? e : null;
}
function xi(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = Y, window.Ashlar.attrSpec = J, window.Ashlar.attrStr = Q, window.Ashlar.attrInt = Qt, window.Ashlar.attrBool = Nt, window.Ashlar.attrList = zn, window.Ashlar.attrEnum = Xr, window.Ashlar.attrFloat = Oe, window.Ashlar.attrJson = Wn);
const en = 100, mn = /* @__PURE__ */ new Map();
let gn = !1;
function Ri() {
  mn.clear(), gn = !1;
}
function Jr() {
  return Br() ? {} : null;
}
function Zr(t, e, n, a) {
  let o = mn.get(e);
  o || mn.set(e, o = /* @__PURE__ */ new Map());
  let u = o.get(n);
  u || o.set(n, u = { count: 0, round: null }), u.round !== t && (u.round = t, gn || (gn = !0, setTimeout(Ri, 0)), ++u.count === en && K(
    n ? "[ashlar-core] " + a + ': the effect for "' + n + '" ran ' + en + " rounds in a row without the browser getting a turn. Likely a loop: an effect that writes its own attribute." : "[ashlar-core] A render function ran " + en + " rounds in a row without the browser getting a turn. Likely a loop: a render that schedules itself.",
    e
  ));
}
function Me(t, e) {
  if (!t[e.attribute]) {
    window.Ashlar._persistSink && t.hasAttribute && t.hasAttribute("data-ashlar-persist") && window.Ashlar._persistSink(t, e.selector);
    try {
      t[e.attribute] = new e.ComponentFn(t);
    } catch (n) {
      console.error("[" + e.attribute + "] init failed", t, n);
    }
  }
}
function ta(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const u = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(u) && Me(t, i), t.querySelectorAll) {
    const d = t.querySelectorAll(u);
    for (let s = 0; s < d.length; s++)
      Me(d[s], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function Ii() {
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
function ea() {
  return typeof window < "u" && window.Ashlar && window.Ashlar._bootHolds || 0;
}
function lt(t) {
  typeof window < "u" ? (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || [], window.Ashlar._bootHolds > 0 ? window.Ashlar._bootQueue.push(t) : setTimeout(t, 0)) : t();
}
function Ve() {
  window.Ashlar = window.Ashlar || {};
  const t = window.Ashlar._attrRegistry = window.Ashlar._attrRegistry || { byAttr: /* @__PURE__ */ new Map(), reactive: [], persist: [] };
  return t.byReactive = t.byReactive || /* @__PURE__ */ new Map(), t.reactiveWildcard = t.reactiveWildcard || [], t;
}
function na(t) {
  const e = Ve(), n = t.observed || [];
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    e.byAttr.has(o) || e.byAttr.set(o, []), e.byAttr.get(o).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const o = e.byDeclaredAttr.get(a);
      o.some((u) => u.componentTag === t.componentTag) || o.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = xi(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const o of a)
        e.byReactive.has(o) || e.byReactive.set(o, []), e.byReactive.get(o).push(t);
  }
  t.persist && e.persist.push(t), Kn();
}
function ra() {
  if (We()) return null;
  const t = Ve();
  if (t.reactiveWildcard.length > 0) return null;
  const e = /* @__PURE__ */ new Set();
  for (const n of t.byAttr.keys()) e.add(n);
  for (const n of t.byReactive.keys()) e.add(n);
  if (t.byDeclaredAttr)
    for (const n of t.byDeclaredAttr.keys()) e.add(n);
  return e.size || e.add("data-ashlar-debug"), Array.from(e);
}
function aa(t) {
  const e = Jr();
  for (let n = 0; n < t.length; n++)
    try {
      Di(t[n], e);
    } catch (a) {
      console.error("[ashlar-core] mutation handler failed", t[n].target, a);
    }
}
function qi() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const n = ra(), a = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  n && (a.attributeFilter = n), t.observe(document.body, a), e.length && aa(e);
}
function Kn() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(qi));
}
function or(t, e, n, a, o) {
  for (let u = 0; u < t.length; u++) {
    const i = t[u];
    if (!e[i.attribute]) continue;
    const s = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    s && (o && Zr(o, e, n, i.componentTag), s(e, n, a));
  }
}
function Di(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, o = Ve(), u = o.byAttr.get(n), i = n.indexOf("data-") === 0 ? o.byReactive.get(n) : void 0, d = !!(o.byDeclaredAttr && o.byDeclaredAttr.has(n));
  if (!a && !u && !i && !(d && wt(t.target)))
    return;
  const s = t.target;
  if (t.oldValue === s.getAttribute(n)) return;
  if (d && wt(s)) {
    const l = o.byDeclaredAttr.get(n), g = s.getAttribute(n);
    for (let m = 0; m < l.length; m++)
      Yr(l[m].spec, g, n, l[m].componentTag, s);
  }
  if (window.Ashlar._debugSink && (a || u || i) && window.Ashlar._debugSink("attr", n, s, { oldValue: t.oldValue, newValue: s.getAttribute(n) }), i && or(i, s, n, t.oldValue, e), a && o.reactiveWildcard.length && or(o.reactiveWildcard, s, n, t.oldValue, e), !u) return;
  const r = u.length > 1 ? u.slice() : u;
  for (let l = 0; l < r.length; l++) {
    const g = r[l];
    if (!g._ashlarDisposed) {
      if (g.handler) {
        g.handler(s, n, t.oldValue);
        continue;
      }
      g.onAttributeChange && s[g.attribute] ? g.onAttributeChange(s, n) : (ta(s, g.selector, g.attribute, g.ComponentFn), g.onInit && g.onInit(s));
    }
  }
}
function ia() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = Kn, gt(function() {
    const t = new MutationObserver(aa);
    window.Ashlar._attrObserver = t;
    const e = ra(), n = {
      attributes: !0,
      subtree: !0,
      attributeOldValue: !0
    };
    e && (n.attributeFilter = e), t.observe(document.body, n);
  }, "ashlar-core"));
}
function Ne() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleRegistry = window.Ashlar._lifecycleRegistry || [];
}
function Pe() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._subtreeRegistry = window.Ashlar._subtreeRegistry || [];
}
function lr(t, e) {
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
            } catch (u) {
              console.error("[" + a.attribute + "] destroy failed", t, u);
            }
          if (delete t[a.attribute], document.contains(t)) return;
        } else if (a.onDestroy && a.query && t.matches && t.matches(a.query) && (a.onDestroy(t), document.contains(t)))
          return;
      }
    }
}
function sa(t) {
  const e = Ne();
  if (!e.length) return;
  const n = t.target;
  if (n) {
    const i = n.nodeType === 1 ? n : n.parentElement;
    if (i && (i.isContentEditable || i.closest && i.closest('[contenteditable]:not([contenteditable="false"])')))
      return;
  }
  const a = e.slice(), o = Pe(), u = o.length ? o.slice() : o;
  if (t.target && u.length)
    for (let i = 0; i < u.length; i++) {
      const d = u[i];
      if (d._ashlarDisposed) continue;
      const s = d.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(s) ? t.target : t.target.closest ? t.target.closest(s) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(s) : null;
      r && d.onSubtreeChange(r, t);
    }
  for (let i = 0; i < t.addedNodes.length; i++) {
    const d = t.addedNodes[i];
    if (d.nodeType !== 1) continue;
    const s = !!(d.firstElementChild || d.children && d.children.length);
    for (let r = 0; r < a.length; r++) {
      const l = a[r];
      if (l._ashlarDisposed) continue;
      const g = l.query;
      if (g && (d.matches && d.matches(g) && (l.ComponentFn && Me(d, l), l.onInit && l.onInit(d)), s && d.querySelectorAll)) {
        const m = d.querySelectorAll(g);
        for (let _ = 0; _ < m.length; _++)
          l.ComponentFn && Me(m[_], l), l.onInit && l.onInit(m[_]);
      }
    }
  }
  for (let i = 0; i < t.removedNodes.length; i++) {
    const d = t.removedNodes[i];
    if (!(d.nodeType !== 1 || document.contains(d)) && (lr(d, a), (d.firstElementChild || d.children && d.children.length) && d.querySelectorAll)) {
      const s = d.querySelectorAll("*");
      for (let r = 0; r < s.length; r++) lr(s[r], a);
    }
  }
}
function _n() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, gt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            sa(a);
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
function jn(t) {
  if (typeof window > "u") return t();
  window.Ashlar = window.Ashlar || {};
  const e = window.Ashlar._lifecycleObserver;
  if (!e) return t();
  const n = e.takeRecords();
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (o.type === "childList")
      try {
        sa(o);
      } catch (u) {
        console.error("[ashlar-core] lifecycle handler failed", o.target, u);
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
function Pt(t, e) {
  const n = t ? Array.from(t) : [], a = { observed: n, handler: e };
  na(a), ia();
  let o = !1;
  return function() {
    if (o) return;
    o = !0, a._ashlarDisposed = !0;
    const i = Ve();
    for (let d = 0; d < n.length; d++) {
      const s = n[d], r = i.byAttr.get(s);
      if (r) {
        const l = r.indexOf(a);
        l !== -1 && r.splice(l, 1), r.length || i.byAttr.delete(s);
      }
    }
    Kn();
  };
}
function Oi() {
  return window.Ashlar = window.Ashlar || {}, window.Ashlar._lifecycleDisposers = window.Ashlar._lifecycleDisposers || /* @__PURE__ */ new WeakMap();
}
function fe(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = Ne(), n = Oi();
  if (e.indexOf(t) !== -1 && n.has(t))
    return _n(), n.get(t);
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && Pe().push(t)), _n();
  let a = !1;
  function o() {
    if (a) return;
    a = !0, n.get(t) === o && n.delete(t), t._ashlarDisposed = !0;
    const u = Ne(), i = u.indexOf(t);
    i !== -1 && u.splice(i, 1);
    const d = Pe(), s = d.indexOf(t);
    s !== -1 && d.splice(s, 1);
  }
  return n.set(t, o), o;
}
function j(t, e, n, a, o = {}) {
  const u = o.extraAttributes || [], i = o.onAttributeChange || null, d = o.onSubtreeChange || null, s = o.onInit || null, r = o.onAttrChange || null, l = o.effects || null, g = o.attributes || null, m = g ? Li(g) : l, _ = g ? new Set(Object.keys(g)) : null, f = o.persist || null;
  function y(L) {
    const A = L || document.body;
    if (ta(A, t, e, n), g && We())
      for (const v in g) {
        const w = g[v], b = Array.from(A.querySelectorAll("[" + v + "]"));
        A.matches && A.matches("[" + v + "]") && b.push(A);
        for (let S = 0; S < b.length; S++) {
          const C = b[S];
          wt(C) && Yr(w, C.getAttribute(v), v, a, C);
        }
      }
    s && s(A);
  }
  const h = [];
  if (t.indexOf("[") !== -1) {
    const L = /\[([\w-]+)/g;
    let A;
    for (; (A = L.exec(t)) !== null; )
      h.push(A[1]);
  } else
    h.push(t);
  na({
    selector: t,
    attribute: e,
    componentTag: a,
    attributes: g,
    ComponentFn: n,
    onInit: s,
    observed: h.concat(u),
    onAttributeChange: i,
    onAttrChange: r,
    effects: m,
    declared: _,
    persist: f
  }), ia();
  const c = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, p = o.subtreeQuery || (c ? t : "[" + t + "]"), E = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: d,
    query: p
  };
  Ne().push(E), d && p && Pe().push(E), _n(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = y, window.Ashlar.registerComponent = j, window.Ashlar.observeLifecycle = fe, window.Ashlar.observeAttributes = Pt, window.Ashlar.withoutLifecycle = jn);
  function T() {
    ea() > 0 ? lt(function() {
      y(document.body);
    }) : y(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", T) : T(), y;
}
function Ge(t) {
  let e = !1;
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    if (!(a === "" || a == null) && (e = !0, !Number.isFinite(Number(a))))
      return "string";
  }
  return e ? "number" : "string";
}
function $e(t, e, n, a) {
  if (n === "number") {
    const i = parseFloat(t), d = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(d) ? 0 : d);
  }
  const o = t != null ? String(t) : "", u = e != null ? String(e) : "";
  return a ? a.compare(o, u) : o < u ? -1 : o > u ? 1 : 0;
}
function Ct(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const o = Jr();
      o && Zr(o, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Ct);
function oa(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, o = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const u = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, d = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let l = 0, g = 0, m = t.queryGen ?? 0, _ = { sort: null, filters: {}, search: "" }, f = null, y = 0, h = 0, c = 0, p = !1;
  function E(w) {
    s.set(w, ++y);
  }
  function T() {
    const w = Math.min(h, l), b = Math.min(c, l);
    if (b <= w) return [w, w];
    const S = Math.min(a, Math.floor(Math.max(0, e - (b - w)) / 2)), C = Math.max(0, w - S), R = Math.min(l, b + S);
    return [C, R];
  }
  function L() {
    return !!(_ && (_.search || _.filters && Object.keys(_.filters).length));
  }
  function A() {
    const [w, b] = c > h ? T() : [0, Math.min(e, l)], S = Math.max(e, b - w);
    if (d.size <= S) return;
    const C = Array.from(d.keys()).sort(function(k, I) {
      const x = k >= w && k < b, O = I >= w && I < b;
      return x !== O ? x ? 1 : -1 : (s.get(k) || 0) - (s.get(I) || 0);
    });
    let R = 0;
    for (; d.size > S && R < C.length; )
      d.delete(C[R]), s.delete(C[R]), R++;
  }
  function v(w, b) {
    r.add(w), u(_, w, b);
  }
  return {
    get: function(w) {
      return d.get(w);
    },
    has: function(w) {
      return d.has(w);
    },
    peek: function() {
      return d.size ? d.values().next().value : void 0;
    },
    get logicalTotal() {
      return l;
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
    ensure: function(w, b) {
      clearTimeout(f), h = w, c = b;
      for (let x = w; x < b; x++)
        d.has(x) && E(x);
      if (A(), l <= 0) return;
      const [S, C] = T();
      if (C <= S) return;
      const R = Math.floor(S / n), k = Math.floor(Math.max(0, C - 1) / n);
      let I = -1;
      for (let x = R; x <= k; x++) {
        const O = x * n, M = Math.min(n, l - O);
        let N = !1;
        const B = Math.max(O, S), U = Math.min(O + M, C);
        for (let H = B; H < U; H++)
          if (!d.has(H)) {
            N = !0;
            break;
          }
        if (N && !r.has(O)) {
          I = O;
          break;
        }
      }
      I !== -1 && (f = setTimeout(function() {
        v(I, n);
      }, o));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(w) {
      if (w = w || {}, w.queryGen != null && w.queryGen !== m) return !1;
      const b = w.offset || 0, S = w.data || [];
      let C = 0;
      for (let R = 0; R < S.length; R++)
        S[R] != null && C++;
      if (C === 0 && w.filtered > 0)
        return r.delete(b), !1;
      p && (d.clear(), s.clear(), p = !1), g = w.total != null ? w.total : g, l = w.filtered != null ? w.filtered : w.data ? w.data.length : l;
      for (let R = 0; R < S.length; R++)
        S[R] != null && (d.set(b + R, S[R]), E(b + R));
      return r.delete(b), A(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(w) {
      w && (_ = w), v(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(w) {
      m++, r.clear(), clearTimeout(f), w && (_ = w), p = !0, v(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      m++, r.clear(), clearTimeout(f), p = !0;
      const w = Math.max(0, Math.floor(h / n) * n);
      v(w, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(w) {
      r.delete(w);
    },
    destroy: function() {
      m++, clearTimeout(f), d.clear(), s.clear(), r.clear();
    },
    configure: function(w) {
      w = w || {};
      let b = !1;
      if (w.windowSize != null && w.windowSize > 0 && w.windowSize !== e) {
        const S = w.windowSize < e;
        e = w.windowSize, S && A(), b = !0;
      }
      w.pageSize != null && w.pageSize > 0 && (n = w.pageSize), w.threshold != null && w.threshold >= 0 && (a = w.threshold), w.fetchDebounce != null && w.fetchDebounce >= 0 && (o = w.fetchDebounce), this.ensure(h, c), b && i();
    },
    setGrandTotal: function(w) {
      w == null || isNaN(w) || w < 0 || (g = w, L() || (l = w), i());
    }
  };
}
const Fe = 200, la = 15;
function ca(t, e, n, a, o = la, u = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / u), d = Math.min(i, Math.floor(Math.max(0, t) / n)), s = Math.max(0, d - o), r = Math.min(i, s + Math.ceil(e / n) + 2 * o);
  return {
    start: s * u,
    end: Math.min(a, r * u),
    topPadding: s * n,
    bottomPadding: (i - r) * n
  };
}
function da(t) {
  const e = [];
  for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const a = getComputedStyle(n);
    if ((a.overflowY === "auto" || a.overflowY === "scroll") && e.push(n), a.position === "fixed") break;
  }
  return e;
}
function Be(t, e) {
  const n = da(t).concat(document.scrollingElement), a = n.map(function(o) {
    return o.scrollTop;
  });
  e(), n.forEach(function(o, u) {
    o.scrollTo({ top: a[u], behavior: "instant" });
  });
}
function ua({ host: t, body: e, from: n = e, onFrame: a, onResize: o }) {
  let u = [], i = [], d = t.offsetWidth, s = !1, r = null;
  const l = new ResizeObserver(g);
  function g() {
    r === null && (r = requestAnimationFrame(_));
  }
  function m() {
    s = !0, g();
  }
  function _() {
    r = null;
    const h = d;
    d = t.offsetWidth, d && ((s || d !== h) && (s = !1, y(), f(), o()), a());
  }
  function f() {
    u = da(n), u.concat(window).forEach(function(h) {
      h.addEventListener("scroll", g, { passive: !0 });
    }), u.concat(t).forEach(function(h) {
      l.observe(h);
    }), i = u.filter(function(h) {
      return h !== t && t.contains(h);
    }).concat(t).map(function(h) {
      return { el: h, value: h.style.overflowAnchor };
    }), i.forEach(function(h) {
      h.el.style.overflowAnchor = "none";
    });
  }
  function y() {
    u.concat(window).forEach(function(h) {
      h.removeEventListener("scroll", g);
    }), l.disconnect(), i.forEach(function(h) {
      h.el.style.overflowAnchor = h.value;
    });
  }
  return f(), window.addEventListener("resize", m, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const h = u.map(function(E) {
        return { top: E.getBoundingClientRect().top + E.clientTop, height: E.clientHeight };
      });
      h.push({ top: 0, height: window.innerHeight });
      const c = h.reduce(function(E, T) {
        const L = Math.min(E.height, T.height), A = E.top + E.height - L;
        return { top: Math.max(E.top, Math.min(T.top, A)), height: L };
      }), p = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: c.top - p, height: c.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(h) {
      (u.find(function(p) {
        return p.scrollHeight > p.clientHeight;
      }) || window).scrollBy({ top: h, behavior: "instant" });
    },
    // Asks for a frame after a change that neither scrolls nor resizes a box, such as rows with a new height.
    schedule: g,
    destroy: function() {
      y(), window.removeEventListener("resize", m), r !== null && cancelAnimationFrame(r);
    }
  };
}
const cr = 10;
function Mi(t, { axis: e = "x", edge: n = "end", onStart: a, onResize: o, onEnd: u }) {
  const i = e === "y" ? "ArrowUp" : "ArrowLeft", d = e === "y" ? "ArrowDown" : "ArrowRight";
  let s = null, r = null, l = null;
  function g(b) {
    return e === "y" ? b.clientY : b.clientX;
  }
  function m(b) {
    return Math.min(s.max, Math.max(s.min, b));
  }
  function _(b) {
    return m(s.size + s.sign * (g(b) - s.origin));
  }
  function f() {
    if (r = null, l === null) return;
    const b = l;
    l = null, b !== s.reported && (s.reported = b, o(b));
  }
  function y(b) {
    l = b, r === null && (r = requestAnimationFrame(f));
  }
  function h(b, S) {
    const C = a();
    if (!C) return !1;
    const R = e === "x" && getComputedStyle(t).direction === "rtl";
    return s = {
      pointerId: b,
      origin: S,
      sign: n === "end" !== R ? 1 : -1,
      size: C.size,
      min: C.min,
      max: C.max,
      reported: C.size
    }, !0;
  }
  function c() {
    r !== null && cancelAnimationFrame(r), r = null, l = null, t.removeEventListener("pointermove", E), t.removeEventListener("pointerup", T), t.removeEventListener("pointercancel", L), t.removeEventListener("keyup", w), t.removeEventListener("blur", w);
  }
  function p(b) {
    b || (r !== null && cancelAnimationFrame(r), f());
    const S = b ? s.size : s.reported;
    c(), s = null, u && u({ size: S, canceled: b });
  }
  function E(b) {
    b.pointerId === s.pointerId && y(_(b));
  }
  function T(b) {
    b.pointerId === s.pointerId && ((l !== null || g(b) !== s.origin) && (l = _(b)), p(!1));
  }
  function L(b) {
    b.pointerId === s.pointerId && p(!0);
  }
  function A(b) {
    s || b.button !== 0 || !h(b.pointerId, g(b)) || (b.preventDefault(), t.setPointerCapture(b.pointerId), t.addEventListener("pointermove", E), t.addEventListener("pointerup", T), t.addEventListener("pointercancel", L));
  }
  function v(b) {
    if (s && s.pointerId !== null) return;
    if (b.key === "Escape") {
      if (!s) return;
      b.preventDefault(), p(!0);
      return;
    }
    if (b.key !== i && b.key !== d || b.ctrlKey || b.altKey || b.shiftKey || b.metaKey) return;
    if (!s) {
      if (!h(null, 0)) return;
      t.addEventListener("keyup", w), t.addEventListener("blur", w);
    }
    b.preventDefault();
    const S = l === null ? s.reported : l;
    y(m(S + s.sign * (b.key === d ? cr : -cr)));
  }
  function w() {
    p(!1);
  }
  return t.addEventListener("pointerdown", A), t.addEventListener("keydown", v), {
    // Silent: no callback runs after destroy.
    destroy: function() {
      t.removeEventListener("pointerdown", A), t.removeEventListener("keydown", v), s && (s.pointerId !== null && t.hasPointerCapture(s.pointerId) && t.releasePointerCapture(s.pointerId), c(), s = null);
    }
  };
}
function ha(t) {
  return (t || "").replace(/^#/, "");
}
function Rt(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = ha(e);
  if (!a) return n;
  const o = a.split("&");
  for (let u = 0; u < o.length; u++) {
    const i = o[u];
    if (!i) continue;
    const d = i.indexOf(":"), s = d > -1 ? i.slice(0, d) : i, r = d > -1 ? i.slice(d + 1) : "";
    if (s)
      try {
        n[s] = decodeURIComponent(r);
      } catch {
        n[s] = r;
      }
  }
  return n;
}
function rt(t) {
  if (!t) return null;
  const e = Rt();
  return t in e ? e[t] : null;
}
function ut(t, e) {
  if (!t) return;
  const n = Rt();
  e == null ? delete n[t] : n[t] = String(e);
  const o = Object.keys(n).map(function(u) {
    const i = n[u];
    return i === "" ? u : u + ":" + encodeURIComponent(i);
  }).join("&");
  ha(location.hash) !== o && (location.hash = o);
}
function Vn(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function At(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function fa(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function yn(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function pa(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function bn(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), o = a ? a.split(",").map(function(u) {
    try {
      return decodeURIComponent(u);
    } catch {
      return u;
    }
  }).filter(Boolean) : [];
  return { key: n, values: o };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = Rt, window.Ashlar.hashGet = rt, window.Ashlar.hashSet = ut, window.Ashlar.hashLinkClick = Vn, window.Ashlar.resolveHashNamespace = At, window.Ashlar.hashSortEncode = fa, window.Ashlar.hashSortDecode = yn, window.Ashlar.hashFilterEncode = pa, window.Ashlar.hashFilterDecode = bn);
function Ni(t) {
  return (t || "").replace(/^\?/, "");
}
function wn(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = Ni(e);
  if (!a) return n;
  const o = new URLSearchParams(a);
  for (const [u, i] of o.entries())
    n[u] = i;
  return n;
}
function bt(t) {
  if (!t || typeof window > "u") return null;
  const e = new URLSearchParams(window.location.search);
  return e.has(t) ? e.get(t) : null;
}
function ce(t, e) {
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
function ma(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function vn(t, e) {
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
function ga(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function An(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = wn, window.Ashlar.queryGet = bt, window.Ashlar.querySet = ce, window.Ashlar.resolveQueryParam = qt, window.Ashlar.querySortEncode = ma, window.Ashlar.querySortDecode = vn, window.Ashlar.queryFilterEncode = ga, window.Ashlar.queryFilterDecode = An);
function Ue(t, e, n, a) {
  const o = typeof a == "number" ? a : 4, u = window.innerWidth, i = window.innerHeight, d = e.width, s = e.height, r = (n || "bottom").split("-"), l = r[0], g = r[1] === "start" || r[1] === "end" ? r[1] : "center", m = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, _ = m[l] || m.bottom;
  function f(E) {
    return E === "top" || E === "bottom" ? g === "start" ? t.left : g === "end" ? t.right - d : t.left + (t.width - d) / 2 : g === "start" ? t.top : g === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function y(E) {
    let T, L, A = !0;
    return E === "top" ? (T = t.top - o - s, L = f(E), T < 0 && (A = !1)) : E === "bottom" ? (T = t.bottom + o, L = f(E), T + s > i && (A = !1)) : E === "left" ? (T = f(E), L = t.left - o - d, L < 0 && (A = !1)) : (T = f(E), L = t.right + o, L + d > u && (A = !1)), { top: T, left: L, side: E, fits: A };
  }
  let h = null;
  for (let E = 0; E < _.length; E++) {
    const T = y(_[E]);
    if (T.fits) {
      h = T;
      break;
    }
  }
  h || (h = y(_[0]));
  let c = h.top, p = h.left;
  return d >= u ? p = 0 : (p < 0 && (p = 0), p + d > u && (p = u - d)), s >= i ? c = 0 : (c < 0 && (c = 0), c + s > i && (c = i - s)), { top: c, left: p, placement: h.side };
}
function En(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, o = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const u = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = o, { width: u, height: i };
}
let ie = null;
const Pi = "ashlar:storage-salt:v1", dr = 32768;
function ur(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += dr)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + dr, n))
    );
  return btoa(e);
}
function hr(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let o = 0; o < n; o++)
    a[o] = e.charCodeAt(o);
  return a;
}
function _a(t, e) {
  let n = ie, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function Fi(t, e = {}) {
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
  const o = e.salt || Pi, u = typeof o == "string" ? a.encode(o) : o, i = e.iterations || 1e5, d = await crypto.subtle.importKey(
    "raw",
    a.encode(t),
    "PBKDF2",
    !1,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: u,
      iterations: i,
      hash: "SHA-256"
    },
    d,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function fr(t, e = {}) {
  if (!t) {
    ie = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    ie = await Fi(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), ie = null, n;
  }
}
function we() {
  return ie;
}
async function Bi(t, e, n) {
  const { key: a } = _a(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const o = new TextEncoder(), u = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), d = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: u },
      a,
      o.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: ur(u),
      data: ur(new Uint8Array(d))
    };
  } catch (o) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", o), new Error("[ashlar-crypto] Encryption failed: " + (o && o.message ? o.message : String(o)));
  }
}
async function Ui(t, e, n) {
  const { key: a, options: o } = _a(e), u = o.silent === !0;
  if (!t || !t.encrypted)
    return t;
  if (!a) {
    if (u)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: No active cryptographic key provided");
  }
  if (!t.iv || !t.data) {
    if (u)
      return { ...t, decryptionError: !0 };
    throw new Error("[ashlar-crypto] Decryption failed: Malformed envelope (missing iv or data)");
  }
  try {
    const i = new TextDecoder(), d = hr(t.iv), s = hr(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: d },
      a,
      s
    ), l = i.decode(r);
    try {
      return JSON.parse(l);
    } catch {
      return l;
    }
  } catch (i) {
    if (u)
      return { ...t, decryptionError: !0 };
    throw console.error("[ashlar-core/crypto] Decryption failed. Key may be incorrect or payload tampered:", i), new Error("[ashlar-crypto] Decryption failed. Key may be incorrect or payload tampered: " + (i && i.message ? i.message : String(i)));
  }
}
function ft() {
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
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.uuid = ft);
function ya(t, e = 100, n = 0) {
  const a = parseFloat(String(t)) || 0, o = parseFloat(String(e)) || 100, u = parseFloat(String(n)) || 0, i = Math.max(u, Math.min(a, o)), d = o - u;
  let s = 0;
  return d > 0 && (s = (i - u) / d * 100), s = Math.max(0, Math.min(100, s)), {
    value: a,
    min: u,
    max: o,
    clampedValue: i,
    percentage: s
  };
}
function Gn(t) {
  return t.map(function(e) {
    return e > 0 ? "1" : "0";
  }).join("");
}
function ba(t, e) {
  const n = t.filter(function(u) {
    return u > 0;
  });
  if (!n.length) return null;
  const a = n.reduce(function(u, i) {
    return u + i;
  }, 0), o = e > 0 && a <= e + 1;
  return {
    columns: Gn(t),
    cols: n.map(function(u) {
      return o ? (u / a * 100).toFixed(3) + "%" : u + "px";
    })
  };
}
function Sn(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let o = 0;
  if (Array.isArray(t))
    for (let d = 0; d < t.length; d++)
      a.has(t[d]) && o++;
  else
    o = a.size;
  const u = n > 0 && o === n, i = o > 0 && o < n;
  return { totalCount: n, selectedCount: o, isAllSelected: u, isIndeterminate: i };
}
function Tn(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function wa(t, e, n) {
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
function Hi(t, e, n = !1) {
  return t ? n ? t.el ? t.el.getAttribute(e) : null : le(t, e, !1) : null;
}
function kn(t, e, n = !1) {
  const a = [];
  if (!Array.isArray(t)) return a;
  for (let o = 0; o < t.length; o++) {
    const u = Hi(t[o], e, n);
    u !== null && a.push(u);
  }
  return a;
}
function Xt() {
  return typeof window > "u" || typeof window.matchMedia != "function" ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function et(t) {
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
      const u = +a[1], i = +a[2], d = +a[3], s = new Date(u, i - 1, d);
      return s.getFullYear() !== u || s.getMonth() !== i - 1 || s.getDate() !== d ? null : s;
    }
    const o = new Date(n);
    return isNaN(o.getTime()) ? null : o;
  }
  return null;
}
function zt(t) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const e = t.getFullYear(), n = String(t.getMonth() + 1).padStart(2, "0"), a = String(t.getDate()).padStart(2, "0");
  return e + "-" + n + "-" + a;
}
const yt = {};
function de(t) {
  const e = t || "default";
  if (!yt[e]) {
    const n = new Intl.NumberFormat(t, { useGrouping: !0 }), a = n.formatToParts(1234.5);
    let o = "", u = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (o = a[i].value), a[i].type === "decimal" && (u = a[i].value);
    yt[e] = { groupSep: o, decimalSep: u, fmt: n };
  }
  return yt[e];
}
function $n(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function zi(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = de(e), o = $n(n, a.groupSep, a.decimalSep);
  if (o === "" || o === "-") return NaN;
  const u = parseFloat(o);
  return isNaN(u) ? NaN : u;
}
function nt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", o = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, u = n.userDecimals != null ? n.userDecimals : null;
  if (o !== null) {
    const i = a + "|max:" + o;
    return yt[i] || (yt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: o
    })), yt[i].format(t);
  }
  if (u !== null && u > 0) {
    const i = a + "|exact:" + u;
    return yt[i] || (yt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: u,
      maximumFractionDigits: u
    })), yt[i].format(t);
  }
  return de(e).fmt.format(t);
}
function ne(t) {
  return String(t || "").trim().toLowerCase();
}
function Cn(t) {
  const e = ne(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Wi(t) {
  if (t == null) return null;
  const e = String(t).split(",").map((n) => n.trim()).filter(Boolean);
  return e.length ? e : null;
}
function va(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = String(t).toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (n.indexOf(e[a]) === -1) return !1;
  return !0;
}
function Ki(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
const ji = /^(.+)\[(min|max)\]$/;
function Qe(t) {
  if (typeof t != "string") return null;
  const e = ji.exec(t);
  return e ? { field: e[1], bound: e[2] } : null;
}
function Xe(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  if (Array.isArray(t)) return t.some((a) => Xe(a, e));
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Vi(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function Gi(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function $i(t, e) {
  return (e || "GET") + " " + (t || "");
}
function Qi(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function a(i, d) {
    d = d || {};
    const s = Vi(i), r = Gi(i, d), l = $i(s, r);
    Qi(r) && e.has(l) && (e.get(l).abort(), e.delete(l));
    const g = new AbortController(), m = d.signal;
    let _ = null;
    m && (m.aborted ? g.abort(m.reason) : (_ = function() {
      g.abort(m.reason);
    }, m.addEventListener("abort", _, { once: !0 })));
    const f = Object.assign({}, d, { signal: g.signal });
    return e.set(l, g), t(i, f).finally(function() {
      m && _ && m.removeEventListener("abort", _), e.get(l) === g && e.delete(l);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function o(i) {
    if (!i.detail || !i.detail.url) return;
    const d = i.target, s = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const l = new AbortController(), g = i.detail.signal;
    let m = null;
    g && (g.aborted ? l.abort(g.reason) : (m = function() {
      l.abort(g.reason);
    }, g.addEventListener("abort", m, { once: !0 }))), r && n.set(r, l);
    const _ = { method: s, signal: l.signal };
    i.detail.body !== void 0 && (_.body = i.detail.body), window.fetch(i.detail.url, _).then(function(f) {
      g && m && g.removeEventListener("abort", m), r && n.get(r) === l && n.delete(r), q(d, "ashlar-http:response", {
        ok: f.ok,
        status: f.status,
        response: f
      });
    }).catch(function(f) {
      g && m && g.removeEventListener("abort", m), r && n.get(r) === l && n.delete(r), !(f && f.name === "AbortError") && q(d, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: f
      });
    });
  }
  function u(i) {
    const d = i.detail || {};
    d.all ? window.Ashlar.http.cancelAll() : d.key ? window.Ashlar.http.cancelByKey(d.key) : d.url && window.Ashlar.http.cancel(d.url);
  }
  document.addEventListener("ashlar-http:request", o), document.addEventListener("ashlar-http:cancel", u), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
    cancel: function(i) {
      let d = !1;
      return e.forEach(function(s, r) {
        r.endsWith(" " + i) && (s.abort(), e.delete(r), d = !0);
      }), d;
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
      return e.forEach(function(d, s) {
        const r = s.indexOf(" ");
        i.push({ method: s.slice(0, r), url: s.slice(r + 1) });
      }), n.forEach(function(d, s) {
        i.push({ key: s });
      }), i;
    },
    destroy: function() {
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", o), document.removeEventListener("ashlar-http:cancel", u), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: Q, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = J(n), o = /* @__PURE__ */ new Map();
  function u(i) {
    if (this.dom = i, Y(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    Ii(), this._held = !0;
    const d = this, s = this.url;
    let r = o.get(s);
    return r || (r = fetch(s).then(function(l) {
      if (!l.ok)
        throw new Error("HTTP error! status: " + l.status);
      return l.text();
    }).catch(function(l) {
      throw o.delete(s), l;
    }), o.set(s, r)), r.then(function(l) {
      if (d._destroyed) return;
      const g = document.createElement("template");
      g.innerHTML = l, d.dom.content.appendChild(g.content), q(d.dom, "ashlar-include:loaded", { target: d.dom, url: d.url }), d._held && (d._held = !1, nn());
    }).catch(function(l) {
      d._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + d.url + ":", l), q(d.dom, "ashlar-include:error", { target: d.dom, url: d.url, error: l }), d._held && (d._held = !1, nn()));
    }), this;
  }
  u.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this._held && (this._held = !1, nn()), delete this.dom[e]);
  }, j(t, e, u, "ashlar-include", {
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
  }, a = J(n);
  function o(i) {
    const d = i.target && i.target[e];
    !d || i.defaultPrevented || (d._applyActionMode(null), d._hiddens.forEach(function(s, r) {
      r.form === d.dom ? r.value = s : d._hiddens.delete(r);
    }));
  }
  function u(i) {
    this.dom = i, Y(this, i, a), this._baseAction = i.getAttribute("action") || "", this._hiddens = /* @__PURE__ */ new Map();
    const d = this;
    return this._onLnFill = function(s) {
      s.target === d.dom && (s.detail ? (d.fill(s.detail), d._applyActionMode(s.detail)) : d.dom.reset());
    }, i.addEventListener("ashlar-fill", this._onLnFill), this;
  }
  u.prototype.fill = function(i) {
    if (i && typeof i == "object") {
      const s = this.dom.elements;
      for (let r = 0; r < s.length; r++) {
        const l = s[r];
        if (l.type === "hidden" && l.name !== "_method" && !Object.prototype.hasOwnProperty.call(l, "value") && !this._hiddens.has(l)) {
          const g = l.getAttribute("data-ashlar-fill-as") || l.name;
          g && g in i && this._hiddens.set(l, l.value);
        }
      }
    }
    const d = Fn(this.dom, i);
    for (let s = 0; s < d.length; s++) {
      const r = d[s], l = r.tagName === "SELECT" || r.type === "checkbox" || r.type === "radio";
      r.dispatchEvent(new Event(l ? "change" : "input", { bubbles: !0 }));
    }
  }, u.prototype.reset = function() {
    this.dom.reset();
  }, u.prototype._ensureMethodInput = function() {
    let i = this.dom.querySelector('input[name="_method"]');
    return i || (i = document.createElement("input"), i.type = "hidden", i.name = "_method", i.value = "", this.dom.appendChild(i)), i;
  }, u.prototype._applyActionMode = function(i) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const d = i && i.id != null && i.id !== "" ? i.id : null, s = this._ensureMethodInput();
    if (d !== null) {
      const r = this._actionEdit;
      r ? this.dom.setAttribute("action", r.replace(":id", encodeURIComponent(d))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(d)), s.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), s.value = "";
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this._hiddens.clear(), delete this.dom[e]);
  }, typeof document < "u" && document.addEventListener("reset", o), j(t, e, u, "ashlar-form", {
    attributes: n
  });
})();
const pr = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function mr(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function Xi(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function Yi(t, e) {
  const n = [];
  if (t) {
    const a = Object.keys(pr);
    for (let o = 0; o < a.length; o++) {
      const u = a[o], i = pr[u];
      t[i] && n.push(u);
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
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", o = "ashlar-validate-valid", u = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  }, d = /* @__PURE__ */ new WeakSet();
  let s = null, r = null;
  function l(p, E) {
    const T = [];
    for (const L of Array.from(p.elements)) {
      if (L.form !== p) continue;
      const A = L[e] || (L.hasAttribute(t) ? new c(L, !0) : null);
      A && (A._touched = !0, A.validate(), T.push(L));
    }
    for (const L of T) {
      const A = L[e];
      A && L.form === p && !A.isValid && E.indexOf(L) === -1 && E.push(L);
    }
  }
  function g(p) {
    const E = p.target;
    if (!E || !E.elements) return;
    let T = !1;
    for (const S of E.elements)
      S.form === E && (S[e] || S.hasAttribute(t) && new c(S, !0)) && (T = !0);
    if (!T) return;
    const L = { invalidFields: [] }, A = s, v = r;
    s = E, r = L;
    try {
      q(E, "ashlar-validate:request-validate", L);
    } finally {
      s = A, r = v;
    }
    const w = L.invalidFields;
    l(E, w);
    const b = new Set(w.filter((S) => S && S.isConnected));
    w.length = 0;
    for (const S of b) w.push(S);
    w.length !== 0 && (p.preventDefault(), w.sort(zr), typeof w[0].focus == "function" && w[0].focus());
  }
  function m(p) {
    const E = p.target;
    if (!E || !E.elements || p.detail && p.detail === r) return;
    const T = p.detail && Array.isArray(p.detail.invalidFields) ? p.detail.invalidFields : [];
    l(E, T);
  }
  function _(p) {
    const E = p.target;
    if (p.defaultPrevented || !E || !E.elements) return;
    const T = E.elements;
    for (let L = 0; L < T.length; L++) {
      const A = T[L][e];
      A && T[L].form === E && A.reset();
    }
  }
  function f(p) {
    if (!p || !p.elements) return;
    const E = d.has(p);
    if (p.hasAttribute("novalidate") && !E) return;
    let T = !1;
    for (const L of p.elements)
      if (L.form === p && L[e]) {
        T = !0;
        break;
      }
    T && !E ? (p.setAttribute("novalidate", ""), d.add(p)) : !T && E && (p.removeAttribute("novalidate"), d.delete(p));
  }
  function y(p, E) {
    p && f(p), E && E !== p && f(E);
    const T = typeof document < "u" && document.forms;
    if (T)
      for (const L of T) L !== p && L !== E && f(L);
  }
  function h(p) {
    const E = p[e];
    if (!E) return;
    E._errorItems = void 0;
    const T = E._form;
    E._form = p.form || null, y(T, E._form);
  }
  function c(p, E) {
    if (p[e]) return p[e];
    p[e] = this, this.dom = p, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set(), this._form = p.form || null;
    const T = this, L = p.tagName, A = p.type, v = L === "SELECT" || A === "checkbox" || A === "radio";
    return this._onInput = function() {
      T._touched = !0, T.validate();
    }, this._onChange = function() {
      T._touched = !0, T.validate();
    }, this._onSetCustom = function(w) {
      const b = w.detail && w.detail.error;
      if (!b) return;
      T._customErrors.add(b), T._touched = !0;
      const S = T._getErrorItems();
      if (S)
        for (let C = 0; C < S.length; C++)
          S[C].key === b && S[C].el.classList.remove("hidden");
      p.classList.remove(o), p.classList.add(u), p.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(w) {
      const b = w.detail && w.detail.error, S = T._getErrorItems();
      if (b) {
        if (T._customErrors.delete(b), S)
          for (let C = 0; C < S.length; C++)
            S[C].key === b && S[C].el.classList.add("hidden");
      } else {
        if (S)
          for (let C = 0; C < S.length; C++)
            T._customErrors.has(S[C].key) && S[C].el.classList.add("hidden");
        T._customErrors.clear();
      }
      T._touched && (!s || p.form !== s) && T.validate();
    }, v || p.addEventListener("input", this._onInput), p.addEventListener("change", this._onChange), p.addEventListener("ashlar-validate:set-custom", this._onSetCustom), p.addEventListener("ashlar-validate:clear-custom", this._onClearCustom), f(this._form), !E && Xi(p) && (this._touched = !0, this.validate()), this;
  }
  c.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const p = this.dom.closest(":has(> [" + n + "])");
    if (p) {
      const E = p.querySelector("[" + n + "]");
      if (E) {
        const T = E.querySelectorAll("[" + a + "]");
        this._errorItems = [];
        for (let L = 0; L < T.length; L++)
          this._errorItems.push({
            el: T[L],
            key: T[L].getAttribute(a)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, c.prototype.validate = function() {
    const p = this.dom, E = p.validity, T = mr(E, this._customErrors.size), L = Yi(E, this._customErrors), A = this._getErrorItems();
    if (A)
      for (let b = 0; b < A.length; b++) {
        const S = !L.includes(A[b].key);
        A[b].el.classList.contains("hidden") !== S && A[b].el.classList.toggle("hidden", S);
      }
    p.classList.contains(o) !== T && p.classList.toggle(o, T), p.classList.contains(u) === T && p.classList.toggle(u, !T);
    const v = T ? "false" : "true";
    return p.getAttribute("aria-invalid") !== v && p.setAttribute("aria-invalid", v), q(p, T ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: p, field: p.name, errors: L }), T;
  }, c.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(o) && this.dom.classList.remove(o), this.dom.classList.contains(u) && this.dom.classList.remove(u), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const p = this._getErrorItems();
    if (p)
      for (let E = 0; E < p.length; E++)
        p[E].el.classList.contains("hidden") || p[E].el.classList.add("hidden");
  }, Object.defineProperty(c.prototype, "isValid", {
    get: function() {
      return mr(this.dom.validity, this._customErrors.size);
    }
  }), c.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const p = this._form, E = this.dom.form;
    this._form = null, this.dom.classList.remove(o, u), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e], y(p, E);
  }, typeof document < "u" && (document.addEventListener("submit", g, !0), document.addEventListener("ashlar-validate:request-validate", m), document.addEventListener("reset", _), fe({ query: "form", onInit: y, onDestroy: y }), Pt(["id"], function(p) {
    p.tagName === "FORM" && y(p);
  })), j(t, e, c, "ashlar-validate", {
    attributes: i,
    extraAttributes: ["form"],
    onAttributeChange: h,
    onInit: h
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let o = null;
  const u = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(f) {
    return this.dom = f, d(f), this;
  }
  i.prototype.destroy = function() {
    l(this.dom);
  };
  function d(f) {
    const y = m(f);
    s(y.links), r(y.forms);
  }
  function s(f) {
    for (const y of f) {
      if (y[e + "Trigger"] || y.hostname && y.hostname !== window.location.hostname) continue;
      const h = y.getAttribute("href");
      if (h && h.includes("#")) continue;
      const c = function(p) {
        if (!Hr(p, y)) return;
        const E = p.target.closest(a);
        if (E && E !== y && y.contains(E)) return;
        p.preventDefault();
        const T = y.getAttribute("href");
        T && g("GET", T, null, y);
      };
      y.addEventListener("click", c), y[e + "Trigger"] = c;
    }
  }
  function r(f) {
    for (const y of f) {
      if (y[e + "Trigger"]) continue;
      if (y.hasAttribute(n)) {
        y[e + "ScopeWarned"] || (y[e + "ScopeWarned"] = !0, K("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const h = function(c) {
        if (c.defaultPrevented) return;
        c.preventDefault();
        const p = y.method.toUpperCase(), E = y.action, T = new FormData(y);
        for (const L of y.querySelectorAll('button, input[type="submit"]'))
          L.disabled = !0;
        g(p, E, T, y, function() {
          for (const L of y.querySelectorAll('button, input[type="submit"]'))
            L.disabled = !1;
        });
      };
      y.addEventListener("submit", h), y[e + "Trigger"] = h;
    }
  }
  function l(f) {
    if (!f[e]) return;
    const y = m(f);
    for (const h of y.links)
      h[e + "Trigger"] && (h.removeEventListener("click", h[e + "Trigger"]), delete h[e + "Trigger"]);
    for (const h of y.forms)
      h[e + "Trigger"] && (h.removeEventListener("submit", h[e + "Trigger"]), delete h[e + "Trigger"]);
    delete f[e];
  }
  function g(f, y, h, c, p) {
    if ($(c, "ashlar-ajax:before-start", { method: f, url: y }).defaultPrevented) return;
    f === "GET" && o && o(), q(c, "ashlar-ajax:start", { method: f, url: y }), c.classList.add("ashlar-ajax--loading");
    const T = document.createElement("span");
    T.className = "ashlar-ajax-spinner", c.appendChild(T);
    function L() {
      c.classList.remove("ashlar-ajax--loading");
      const C = c.querySelector(".ashlar-ajax-spinner");
      C && C.remove(), p && p();
    }
    let A = y;
    const v = document.querySelector('meta[name="csrf-token"]'), w = v ? v.getAttribute("content") : null;
    h instanceof FormData && w && h.append("_token", w);
    const b = {
      method: f,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (w && (b.headers["X-CSRF-TOKEN"] = w), f === "GET" && h) {
      const C = new URLSearchParams(h);
      A = y + (y.includes("?") ? "&" : "?") + C.toString();
    } else f !== "GET" && h && (b.body = h);
    let S = null;
    if (f === "GET") {
      const C = new AbortController();
      b.signal = C.signal, S = function() {
        o = null, C.abort(), L(), q(c, "ashlar-ajax:aborted", { method: f, url: A });
      }, o = S;
    }
    fetch(A, b).then(function(C) {
      const R = C.ok, k = C.status;
      return C.text().then(function(I) {
        let x = null, O = null;
        if (I && I.trim())
          try {
            x = JSON.parse(I);
          } catch (M) {
            O = M;
          }
        return { ok: R, status: k, data: x, parseError: O };
      });
    }).then(function(C) {
      S && o === S && (o = null);
      const R = C.status, k = C.data, I = C.parseError;
      if (C.ok && !I) {
        if (k && k.title && (document.title = k.title), k && k.content)
          for (const x in k.content) {
            const O = document.getElementById(x);
            O && (O.innerHTML = k.content[x]);
          }
        if (c.tagName === "A") {
          const x = c.getAttribute("href");
          x && window.history.pushState({ ajax: !0 }, "", x);
        } else c.tagName === "FORM" && c.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", A);
        q(c, "ashlar-ajax:success", { method: f, url: A, data: k });
      } else
        q(c, "ashlar-ajax:error", {
          method: f,
          url: A,
          status: R,
          data: k,
          error: I || null
        });
      L(), q(c, "ashlar-ajax:complete", { method: f, url: A });
    }).catch(function(C) {
      C && C.name === "AbortError" || (S && o === S && (o = null), q(c, "ashlar-ajax:error", { method: f, url: A, status: 0, data: null, error: C }), L(), q(c, "ashlar-ajax:complete", { method: f, url: A }));
    });
  }
  function m(f) {
    const y = { links: [], forms: [] };
    return f.tagName === "A" && f.getAttribute(t) !== "false" ? y.links.push(f) : f.tagName === "FORM" && f.getAttribute(t) !== "false" ? y.forms.push(f) : (y.links = Array.from(f.querySelectorAll('a:not([data-ashlar-ajax="false"])')), y.forms = Array.from(f.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), y;
  }
  const _ = j(t, e, i, "ashlar-ajax", {
    attributes: u,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(f, y) {
      if (f.getAttribute(t) !== "false")
        for (const h of y.addedNodes)
          h.nodeType === 1 && d(h);
    }
  });
  _.destroy = l;
})();
function Ji(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const o = n ? !a : !t.some((r) => r.match), u = [], i = [];
  for (const r of t)
    if (!(!r.targetEl && !r.isPending)) {
      if (!r.match) {
        const l = e && r.hasHydrate && r.hasChildren;
        !r.hasKeep && r.hasChildren && !l && r.targetEl && u.push(r);
        continue;
      }
      r.hasKeep && r.mountedTemplate === r.match.route.templateNode || i.push(Object.assign({}, r, {
        skipMount: e && r.hasHydrate && r.hasChildren
      }));
    }
  i.sort((r, l) => r.regionKey === "__primary__" ? -1 : l.regionKey === "__primary__" ? 1 : 0);
  const s = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: o, clears: u, swaps: i, owner: s };
}
function se(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function Zi(t, e) {
  const n = se(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function Aa(t, e) {
  const n = se(e);
  if (!n) return t || "/";
  const a = t || "/", o = a.indexOf("#"), u = o !== -1 ? a.slice(0, o) : a, i = o !== -1 ? a.slice(o) : "", d = u.indexOf("?"), s = d !== -1 ? u.slice(0, d) : u, r = d !== -1 ? u.slice(d) : "";
  let l;
  if (s === n)
    l = n + "/";
  else if (s.startsWith(n + "/"))
    l = s;
  else {
    const g = s.startsWith("/") ? s : "/" + s;
    l = g === "/" ? n + "/" : n + g;
  }
  return l + r + i;
}
function Ea(t, e) {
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
function Ln() {
  if (typeof document > "u") return "";
  const t = document.querySelector("[data-ashlar-outlet]") || document.querySelector("[data-ashlar-router-base]");
  if (t && t.hasAttribute("data-ashlar-router-base"))
    return se(t.getAttribute("data-ashlar-router-base"));
  const e = document.querySelector("base[href]");
  if (e)
    try {
      const n = new URL(e.getAttribute("href"), window.location.origin);
      return se(n.pathname);
    } catch {
      return se(e.getAttribute("href"));
    }
  return "";
}
const Sa = {
  navigate: function(t) {
    ue(t, { historyAction: "push" });
  },
  replace: function(t) {
    ue(t, { historyAction: "replace" });
  },
  base: function() {
    return Ln();
  },
  toUrl: function(t) {
    return Aa(t, Ln());
  },
  current: function() {
    return He === null ? null : {
      path: He,
      fullPath: Ca,
      base: La,
      params: xa,
      query: Ra,
      route: Ia,
      regions: ka
    };
  }
}, Qn = "data-ashlar-route", Ta = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = Sa);
function rn(t) {
  Na(t), Ma(t), mt.size > 0 && Oa();
}
const ts = {
  "data-ashlar-route": { effect: rn, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: rn, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: rn, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, mt = /* @__PURE__ */ new Map(), an = /* @__PURE__ */ new WeakMap();
let ka = /* @__PURE__ */ new Map(), gr = !1, He = null, Ca = null, La = "", xa = {}, Ra = {}, Ia = null, xn = !1;
function _r(t, e, n) {
  xn ? queueMicrotask(function() {
    q(t, e, n);
  }) : q(t, e, n);
}
function Xn(t) {
  try {
    const d = new URL(t, window.location.origin);
    t = d.pathname + d.search + d.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const o = {};
  if (a) {
    const d = new URLSearchParams(a);
    for (const [s, r] of d.entries())
      o[s] = r;
  }
  const u = Ln();
  return { path: Zi(n, u), query: o, base: u };
}
function qa(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, o = Math.max(n.length, a.length);
  for (let u = 0; u < o; u++) {
    const i = n[u], d = a[u];
    if (i === void 0) return 1;
    if (d === void 0) return -1;
    if (i === "*") return 1;
    if (d === "*") return -1;
    const s = i.startsWith(":"), r = d.startsWith(":");
    if (s && !r) return 1;
    if (!s && r) return -1;
  }
  return 0;
}
function Da(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const o = a.segments, u = {};
    let i = !0;
    if (!(n.length > o.length && o[o.length - 1] !== "*")) {
      for (let d = 0; d < o.length; d++) {
        const s = o[d], r = n[d];
        if (s === "*") {
          u.wildcard = n.slice(d).join("/");
          break;
        }
        if (r === void 0) {
          i = !1;
          break;
        }
        if (s.startsWith(":"))
          u[s.slice(1)] = decodeURIComponent(r);
        else if (s !== r) {
          i = !1;
          break;
        }
      }
      if (i && (o.indexOf("*") !== -1 || n.length <= o.length))
        return { route: a, params: u };
    }
  }
  return null;
}
function Rn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const o = document.getElementById(t);
    return !o && n && K(`[ashlar-router] Explicit target element #${t} not found in DOM`), o;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && K("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function yr(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const o of n)
    for (const u of Object.keys(o))
      if (u.startsWith("ashlar") && o[u] && typeof o[u].destroy == "function")
        try {
          o[u].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${u} on element:`, o, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const o of a) {
    const u = o.ashlarPopover;
    if (u && u.trigger && t.contains(u.trigger))
      try {
        u.destroy();
      } catch (i) {
        console.error("[ashlar-router] Error destroying open popover:", i);
      }
  }
}
function ue(t, e = {}) {
  if (typeof t != "string" || !Mt(t, "href")) {
    K("[ashlar-router] Refusing unsafe navigation URL:", t);
    return;
  }
  const n = typeof window < "u" && window.location ? window.location.origin : "", a = Ea(t, n);
  if (!a.ok) {
    const c = a.reason === "cross-origin" ? "cross-origin" : a.reason === "non-http" ? "non-HTTP" : "unsafe";
    K(`[ashlar-router] Refusing ${c} navigation URL:`, t);
    return;
  }
  const { path: o, query: u, base: i } = Xn(a.relativeUrl), d = Aa(a.relativeUrl, i), s = /* @__PURE__ */ new Map();
  for (const [c, p] of mt)
    s.set(c, Da(o, p.sorted));
  const r = s.get("__primary__") || null, l = Rn("__primary__", { warn: !!r }), g = mt.has("__primary__"), m = [];
  for (const [c, p] of s) {
    const E = c === "__primary__" ? l : Rn(c, { warn: !1 }), T = !E && !!(r && r.route && r.route.templateNode && r.route.templateNode.content && r.route.templateNode.content.querySelector("#" + CSS.escape(c)));
    !E && !T && p && K(`[ashlar-router] Explicit target element #${c} not found in DOM`), m.push({
      regionKey: c,
      match: p,
      targetEl: E,
      isPending: T,
      hasKeep: !!E && E.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!E && E.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!E && E.children.length > 0,
      mountedTemplate: E && an.get(E) || null
    });
  }
  const _ = Ji(m, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: g,
    primaryMatch: r
  });
  if (_.notFound) {
    _r(document.body, "ashlar-router:not-found", { path: o });
    return;
  }
  if ($(l || document.body, "ashlar-router:before-navigate", {
    from: He,
    to: d,
    path: o,
    params: r ? r.params : {},
    query: u
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", d) : e.historyAction === "replace" && window.history.replaceState(null, "", d);
  const y = function() {
    for (const c of _.clears)
      yr(c.targetEl), c.targetEl.replaceChildren(), an.delete(c.targetEl);
    for (const c of _.swaps) {
      if ((c.isPending || !c.targetEl || !document.contains(c.targetEl)) && (c.targetEl = c.regionKey === "__primary__" ? l : document.getElementById(c.regionKey)), !c.targetEl) {
        K(`[ashlar-router] Target element #${c.regionKey} could not be resolved`);
        continue;
      }
      if (c.skipMount || (yr(c.targetEl), c.targetEl.replaceChildren(c.match.route.templateNode.content.cloneNode(!0))), an.set(c.targetEl, c.match.route.templateNode), _.owner && c.regionKey === _.owner.regionKey) {
        if (c.match.route.title) {
          let p = c.match.route.title;
          if (c.match.params)
            for (const [E, T] of Object.entries(c.match.params))
              p = p.replace(new RegExp("\\{\\{\\s*" + E + "\\s*\\}\\}", "g"), T);
          document.title = p;
        }
        if (!e.isHydration) {
          c.targetEl.hasAttribute("tabindex") || c.targetEl.setAttribute("tabindex", "-1");
          const p = c.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          p ? (p.setAttribute("tabindex", "-1"), p.focus()) : c.targetEl.focus(), c.regionKey === "__primary__" && c.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      _r(c.targetEl, "ashlar-router:navigated", {
        path: o,
        fullPath: d,
        base: i,
        params: c.match.params,
        query: u,
        route: c.match.route,
        target: c.targetEl,
        region: c.regionKey,
        isHydration: !!e.isHydration
      });
    }
    He = o, Ca = d, La = i, Ra = u, Ia = r ? r.route : null, xa = r ? r.params : {}, ka = new Map(
      Array.from(s.entries()).map(([c, p]) => [c, p ? { route: p.route, params: p.params } : null])
    );
  }, h = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !h ? document.startViewTransition(y) : y();
}
function es(t) {
  const e = t.target.closest("a");
  if (!e || !Hr(t, e)) return;
  const n = e.getAttribute("href"), a = typeof window < "u" && window.location ? window.location.origin : "", o = Ea(n, a);
  if (!o.ok) return;
  const { path: u } = Xn(o.relativeUrl);
  for (const i of mt.values())
    if (Da(u, i.sorted)) {
      t.preventDefault(), ue(o.relativeUrl, { historyAction: "push" });
      return;
    }
}
function ns(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let o = 0; o < n.length; o++) {
    const u = n[o];
    if (t[u] !== e[u]) return !1;
  }
  return !0;
}
function rs() {
  const t = window.location.pathname + window.location.search, e = Sa.current();
  if (e && e.path != null) {
    const n = Xn(t);
    if (e.path === n.path && ns(e.query, n.query))
      return;
  }
  ue(t, { historyAction: "skip" });
}
function Oa() {
  gr || (gr = !0, gt(function() {
    document.addEventListener("click", es), window.addEventListener("popstate", rs), xn = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    ue(t, { historyAction: "replace", isHydration: !0 }), xn = !1;
  }, "ashlar-router"));
}
function Ma(t) {
  const e = t.getAttribute(Qn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    K(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const a = n || "__primary__";
  mt.has(a) || mt.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const o = mt.get(a);
  if (o.routes.has(e)) {
    K(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const u = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), d = {
    pattern: e,
    segments: i,
    target: n,
    title: u,
    templateNode: t
  }, s = Rn(a);
  s && s.contains(t) && K(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), o.routes.set(e, d), o.sorted = Array.from(o.routes.values()).sort(qa);
}
function Na(t) {
  const e = t.getAttribute(Qn);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", o = mt.get(a);
  o && (o.routes.delete(e), o.sorted = Array.from(o.routes.values()).sort(qa), o.routes.size === 0 && mt.delete(a));
}
function Pa(t) {
  return this.dom = t, Ma(t), this;
}
Pa.prototype.destroy = function() {
  Na(this.dom), delete this.dom[Ta];
};
j(Qn, Ta, Pa, "ashlar-router", {
  attributes: ts,
  onInit: function() {
    mt.size > 0 && Oa();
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
  }, u = /* @__PURE__ */ new Set();
  let i = null;
  function d() {
    i || (i = function(g) {
      if (Ot(g)) return;
      const m = g.target.closest("[" + n + "]");
      if (!m || Mn(m)) return;
      const _ = m.getAttribute(n);
      if (!_) return;
      const f = document.getElementById(_);
      !f || !f[e] || (g.preventDefault(), m.hasAttribute("data-ashlar-modal-mode") ? f.setAttribute("data-ashlar-modal-mode", m.getAttribute("data-ashlar-modal-mode")) : f.hasAttribute("data-ashlar-modal-mode") && f.setAttribute("data-ashlar-modal-mode", "new"), f.setAttribute(t, "open"));
    }, document.addEventListener("click", i));
  }
  function s() {
    u.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function r(g) {
    this.dom = g, this.isOpen = g.getAttribute(t) === "open";
    const m = this;
    return this._onRequestOpen = function() {
      m.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      m.dom.setAttribute(t, "close");
    }, this._onCancel = function(_) {
      _.preventDefault(), m.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !m.isOpen || m.dom.getAttribute(t) !== "open" || m.dom.open || (m._isNativeClosing = !0, m.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(_) {
      const f = _.target.closest("[" + a + "]");
      f && m.dom.contains(f) && (_.preventDefault(), m.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), u.add(this), d(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), q(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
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
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), u.delete(this), s(), this.isOpen) {
        const g = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(_) {
            return _ !== g;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function l(g) {
    const m = g[e];
    if (!m) return;
    const _ = !!m._isNativeClosing;
    m._isNativeClosing = !1;
    const y = g.getAttribute(t) === "open";
    if (y === m.isOpen) {
      y && g.isConnected && !g.open && typeof g.showModal == "function" && g.showModal();
      return;
    }
    if (y) {
      if ($(g, "ashlar-modal:before-open", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "close");
        return;
      }
      m.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof g.showModal == "function" && g.showModal();
      const c = g.querySelector("[autofocus]");
      if (c && pt(c))
        c.focus();
      else {
        const p = g.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), E = Array.prototype.find.call(p, pt);
        if (E) E.focus();
        else {
          const T = g.querySelectorAll("a[href], button:not([disabled])"), L = Array.prototype.find.call(T, pt);
          L && L.focus();
        }
      }
      q(g, "ashlar-modal:open", { modalId: g.id, target: g });
    } else {
      if (!_ && $(g, "ashlar-modal:before-close", { modalId: g.id, target: g }).defaultPrevented) {
        g.setAttribute(t, "open");
        return;
      }
      m.isOpen = !1, g.hasAttribute("data-ashlar-modal-mode") && g.setAttribute("data-ashlar-modal-mode", "new"), typeof g.close == "function" && g.open && g.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), q(g, "ashlar-modal:close", { modalId: g.id, target: g });
    }
  }
  j(t, e, r, "ashlar-modal", {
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
    const l = r.target.closest('a[href^="#"]');
    if (!l) return;
    const g = l.getAttribute("href"), m = Rt(g);
    for (const _ in m) {
      const f = document.getElementById(_);
      if (f && f.ashlarModal) {
        if (!Vn(r)) return;
        ut(_, m[_]), f.ashlarModal.isOpen || q(f, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && q(r, "ashlar-modal:request-open", {});
  }
  function o(r) {
    if (!r || !r.id || !location.hash) return;
    const l = Rt(location.hash);
    r.id in l && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in Rt(location.hash) && a(r);
    }));
  }
  function u() {
    const r = location.hash;
    if (!r) return;
    const l = Rt(r);
    for (const g in l) {
      const m = document.getElementById(g);
      m && o(m);
    }
  }
  function i(r) {
    const l = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let m = 0; m < l.length; m++) {
      const _ = l[m];
      r && r.contains(_) || _.querySelector('[data-ashlar-toggle="open"]') && _.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const g = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let m = 0; m < g.length; m++) {
      const _ = g[m];
      r && r.contains(_) || _.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function d() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let l = 0; l < r.length; l++) {
      const g = r[l], m = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(g.id) : g.id;
      (g.classList.contains("app-sidebar") || g.parentElement && g.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + m + '"][data-ashlar-toggle-action="close"]')) && g.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", u), document.addEventListener("ashlar-router:navigated", function(r) {
    u(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && d());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), fe({
    query: "[data-ashlar-modal]",
    onInit: o
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const l = r.target;
    l && l.id && rt(l.id) !== null && ut(l.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const g = (r.detail || {}).data;
    if (g && g.message) {
      const _ = g.message;
      q(window, "ashlar-toast:enqueue", {
        type: _.type || "success",
        title: _.title || "",
        message: typeof _ == "string" ? _ : _.body || ""
      });
    }
    const m = r.target.closest("[data-ashlar-modal]");
    m && m.ashlarModal && (m.id && rt(m.id) !== null && ut(m.id, null), q(m, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const g = (r.detail || {}).data;
    if (g && g.message) {
      const m = g.message;
      q(window, "ashlar-toast:enqueue", {
        type: m.type || "error",
        title: m.title || "",
        message: typeof m == "string" ? m : m.body || ""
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
  }, j(t, e, s, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: u
  });
})();
function as(t, e) {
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
  function n(l) {
    const g = l[e];
    g && (g.isTextElement ? g._initTextElement() : isNaN(g.value) || g._displayFormatted(g.value));
  }
  const a = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), u = /* @__PURE__ */ new Set();
  let i = !1;
  function d() {
    Yt(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      u.forEach(function(l) {
        l.isTextElement ? l._formatTextContent() : isNaN(l.value) || l._displayFormatted(l.value);
      });
    }));
  }
  function s(l) {
    if (l[e]) return l[e];
    l[e] = this, this.dom = l;
    const g = this;
    if (u.add(this), d(), l.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(f) {
        f.target === l && (g._animating = !0);
      }, this._onCountDone = function(f) {
        f.target === l && (g._animating = !1, g._formatTextContent());
      }, l.addEventListener("ashlar-count:start", this._onCountStart), l.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const m = document.createElement("input");
    m.type = "hidden", m.name = l.name, l.removeAttribute("name"), l.hasAttribute("data-ashlar-fill-as") && m.setAttribute("data-ashlar-fill-as", l.getAttribute("data-ashlar-fill-as")), l.type = "text", l.setAttribute("inputmode", "decimal"), l.insertAdjacentElement("afterend", m), this._hidden = m, this._formReset = he(l, function() {
      const f = l.defaultValue;
      if (f !== "") {
        const y = parseFloat(f);
        if (!isNaN(y)) {
          const h = l.getAttribute("data-ashlar-number-decimals");
          g._setHiddenRaw(y), g._setDisplayRaw(nt(y, Z(l), { maxDecimals: h })), l.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
      }
      g._setHiddenRaw(""), g._setDisplayRaw(""), l.dispatchEvent(new Event("input", { bubbles: !0 }));
    }), oe(m, o, {
      set: function(f, y) {
        if (g._formReset.cancel(), y(f), f !== "" && !isNaN(parseFloat(f))) {
          const h = g.dom.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(nt(parseFloat(f), Z(g.dom), { maxDecimals: h }));
        } else
          g._setDisplayRaw("");
        g.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), oe(l, o, {
      get: function() {
        return o.get.call(l);
      },
      set: function(f) {
        if (g._formReset.cancel(), f === "") {
          g._setDisplayRaw(""), g._setHiddenRaw(""), l.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const y = typeof f == "number" ? f : parseFloat(String(f));
        if (isNaN(y))
          g._setDisplayRaw(String(f)), g._setHiddenRaw("");
        else {
          g._setHiddenRaw(y);
          const h = l.getAttribute("data-ashlar-number-decimals");
          g._setDisplayRaw(nt(y, Z(l), { maxDecimals: h }));
        }
        l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      g._handleInput();
    }, l.addEventListener("input", this._onInput), this._onKeyDown = function(f) {
      if (f.key !== "Backspace") return;
      const y = l.selectionStart, h = l.selectionEnd;
      if (y !== h || y === 0) return;
      const c = de(Z(l)), p = o.get.call(l), E = p[y - 1];
      if (E === c.groupSep || /\s/.test(E)) {
        f.preventDefault();
        const T = y - 2 >= 0 ? y - 2 : 0, L = p.slice(0, T) + p.slice(y);
        o.set.call(l, L), l.setSelectionRange(T, T), l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, l.addEventListener("keydown", this._onKeyDown), this._onPaste = function(f) {
      f.preventDefault();
      const y = (f.clipboardData || window.clipboardData).getData("text"), h = zi(y, Z(l));
      g.value = isNaN(h) ? NaN : h;
    }, l.addEventListener("paste", this._onPaste);
    const _ = l.value;
    if (_ !== "") {
      const f = parseFloat(_);
      if (!isNaN(f)) {
        const y = l.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(f), this._setDisplayRaw(nt(f, Z(l), { maxDecimals: y })), l.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return this;
  }
  s.prototype._initTextElement = function() {
    const l = this.dom;
    let g = l.getAttribute("data-ashlar-value"), m = l.getAttribute("data-ashlar-number");
    const _ = m !== null && m !== "" && m !== "true", f = this._autoValue && g !== null && g === this._mirrorValue;
    f && (_ || l.textContent !== this._formattedText) && (g = null);
    let y = null;
    const h = l.tagName === "DATA" ? l.getAttribute("value") : null;
    g !== null && g !== "" ? y = g : h !== null && h !== "" ? y = h : _ ? y = m : y = l.textContent.trim();
    const c = parseFloat(y);
    if (isNaN(c))
      this._rawValue = null;
    else {
      if (this._rawValue = c, !l.hasAttribute("data-ashlar-value") || f) {
        const p = String(c);
        this._autoValue = !0, this._mirrorValue = p, l.getAttribute("data-ashlar-value") !== p && l.setAttribute("data-ashlar-value", p);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const l = this.dom.getAttribute("data-ashlar-number-decimals"), g = nt(this._rawValue, Z(this.dom), { maxDecimals: l });
      this._formattedText = g, this.dom.textContent !== g && (this.dom.textContent = g);
    }
  }, s.prototype._handleInput = function() {
    const l = this.dom, g = o.get.call(l);
    if (g === "") {
      this._setHiddenRaw(""), q(l, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (g === "-") {
      this._setHiddenRaw(""), q(l, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const m = l.selectionStart;
    let _ = 0;
    for (let b = 0; b < m; b++)
      /[0-9]/.test(g[b]) && _++;
    const f = Z(l), y = de(f);
    let h = g, c = $n(g, y.groupSep, y.decimalSep), p = parseFloat(c);
    if (isNaN(p)) {
      this._setHiddenRaw(""), q(l, "ashlar-number:input", { value: NaN, formatted: g });
      return;
    }
    const E = l.getAttribute("data-ashlar-number-decimals"), T = c.indexOf(".");
    if (E !== null && T !== -1) {
      const b = parseInt(E, 10), S = c.slice(T + 1);
      if (b === 0)
        c = c.slice(0, T), h = h.split(y.decimalSep)[0], p = parseFloat(c), this._setDisplayRaw(h);
      else if (S.length > b) {
        c = c.slice(0, T + 1 + b);
        const C = h.split(y.decimalSep);
        h = C[0] + y.decimalSep + C[1].slice(0, b), p = parseFloat(c), this._setDisplayRaw(h);
      }
    }
    const L = l.getAttribute("data-ashlar-number-max");
    if (L !== null && p > parseFloat(L)) {
      const b = parseFloat(L), S = nt(b, f, { maxDecimals: E });
      this._setDisplayRaw(S), this._setHiddenRaw(b), l.setSelectionRange(S.length, S.length), q(l, "ashlar-number:input", { value: b, formatted: S });
      return;
    }
    if (h.endsWith(y.decimalSep) || y.decimalSep !== "." && h.endsWith(".")) {
      this._setHiddenRaw(p), q(l, "ashlar-number:input", { value: p, formatted: h });
      return;
    }
    const A = c.indexOf(".");
    if (A !== -1 && c.slice(A + 1).endsWith("0")) {
      this._setHiddenRaw(p), q(l, "ashlar-number:input", { value: p, formatted: h });
      return;
    }
    let v;
    if (E !== null)
      v = nt(p, f, { maxDecimals: E });
    else {
      const b = A !== -1 ? c.slice(A + 1).length : 0;
      v = nt(p, f, { userDecimals: b });
    }
    this._setDisplayRaw(v);
    const w = as(v, _);
    l.setSelectionRange(w, w), this._setHiddenRaw(p), q(l, "ashlar-number:input", { value: p, formatted: v });
  }, s.prototype._setHiddenRaw = function(l) {
    this._hidden && o.set.call(this._hidden, String(l));
  }, s.prototype._setDisplayRaw = function(l) {
    this.isTextElement ? this.dom.textContent = String(l) : o.set.call(this.dom, String(l));
  }, s.prototype._displayFormatted = function(l) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const g = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(l, Z(this.dom), { maxDecimals: g }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const l = o.get.call(this._hidden);
      return l === "" ? NaN : parseFloat(l);
    },
    set: function(l) {
      const g = typeof l == "number" ? l : parseFloat(l);
      if (this.isTextElement) {
        isNaN(g) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = g, this.dom.setAttribute("data-ashlar-value", String(g)), this._formatTextContent());
        return;
      }
      if (this._formReset.cancel(), isNaN(g)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(g);
      const m = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(g, Z(this.dom), { maxDecimals: m })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(s.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : o.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    if (this.dom[e] === this) {
      if (u.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement)
        this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone);
      else {
        this._formReset.dispose(), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste);
        const l = this._hidden ? o.get.call(this._hidden) : "";
        this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove(), this._hidden = null), delete this.dom.value, this.dom.type = "number", this.dom.removeAttribute("inputmode"), this.dom.value = l;
      }
      delete this.dom[e];
    }
  };
  function r(l) {
    const g = l[e];
    !g || !g.isTextElement || g._animating || l.textContent !== g._formattedText && (g._autoValue && l.removeAttribute("data-ashlar-value"), g._initTextElement());
  }
  j(t, e, s, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const Fa = /^(short|medium|long)(\s+datetime)?$/, is = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
}, sn = {};
function xe(t, e) {
  const n = String(t) + "|" + JSON.stringify(e);
  if (!sn[n]) {
    const a = new Intl.DateTimeFormat(t, e);
    sn[n] = { fmt: a, language: a.resolvedOptions().locale.toLowerCase().split("-")[0] };
  }
  return sn[n];
}
function ss(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(Fa) ? is[t.trim()] : null;
}
function Wt(t) {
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
    const l = parseInt(a[r], 10);
    if (isNaN(l)) return null;
    o.push(l);
  }
  let u, i, d;
  n === "." ? (u = o[0], i = o[1], d = o[2]) : n === "/" ? (i = o[0], u = o[1], d = o[2]) : a[0].length === 4 ? (d = o[0], i = o[1], u = o[2]) : (u = o[0], i = o[1], d = o[2]), d < 100 && (d += d < 50 ? 2e3 : 1900);
  const s = new Date(d, i - 1, u);
  return s.getFullYear() !== d || s.getMonth() !== i - 1 || s.getDate() !== u ? null : s;
}
function on(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const o = t.getDate(), u = t.getMonth(), i = t.getFullYear(), d = t.getHours(), s = t.getMinutes();
  let r, l;
  const g = (n || "").toLowerCase().split("-")[0];
  let m = !1;
  try {
    m = !!(a && xe(n, { month: "long" }).language !== g);
  } catch {
    m = !!a;
  }
  if (m && a && a.monthsLong)
    r = a.monthsLong[u];
  else
    try {
      r = xe(n, { month: "long" }).fmt.format(t);
    } catch {
      r = String(u + 1);
    }
  if (m && a && a.monthsShort)
    l = a.monthsShort[u];
  else
    try {
      l = xe(n, { month: "short" }).fmt.format(t);
    } catch {
      l = String(u + 1);
    }
  const _ = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: l,
    MM: String(u + 1).padStart(2, "0"),
    M: String(u + 1),
    dd: String(o).padStart(2, "0"),
    d: String(o),
    HH: String(d).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(f) {
    return _[f] !== void 0 ? _[f] : f;
  });
}
function ve(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const o = ss(e);
  if (o)
    try {
      const u = xe(n, o), i = (n || "").toLowerCase().split("-")[0];
      return a && u.language !== i ? on(t, "dd.MM.yyyy", n, a) : u.fmt.format(t);
    } catch {
      return on(t, "dd.MM.yyyy", n, a);
    }
  return on(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(f) {
    const y = f[e];
    if (y) {
      if (y.isTextElement)
        y._initTextElement();
      else if (y.value) {
        const h = et(y.value);
        h && y._displayFormatted(h);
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
  function u(f) {
    return Fa.test(f) || /[dMy]/.test(f) && !et(f) && !Wt(f);
  }
  function i(f, y, h) {
    q(f.dom, "ashlar-date:change", {
      value: y,
      formatted: f.dom.value,
      date: h
    }), f.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function d(f, y, h, c) {
    f._formReset.cancel(), f._setHiddenRaw(y), o.set.call(f._picker, y), f._lastISO = y, c !== void 0 ? (f._isFormatting = !0, f.dom.value = c, f._isFormatting = !1) : h && f._displayFormatted(h), i(f, y, h);
  }
  function s(f) {
    f._formReset.cancel(), f._setHiddenRaw(""), o.set.call(f._picker, ""), f._isFormatting = !0, f.dom.value = "", f._isFormatting = !1, f._lastISO = "", i(f, "", null);
  }
  const r = /* @__PURE__ */ new Set();
  let l = !1;
  function g() {
    Yt(), !l && (l = !0, document.addEventListener("ashlar-core:locale-change", function() {
      r.forEach(function(f) {
        if (f.isTextElement)
          f._formatTextContent();
        else if (f.value) {
          const y = et(f.value);
          y && f._displayFormatted(y);
        }
      });
    }));
  }
  function m(f) {
    if (f[e]) return f[e];
    f[e] = this, this.dom = f, this._destroyed = !1;
    const y = this;
    if (r.add(this), g(), f.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const h = f.value, c = f.name, p = f.parentNode;
    if (p) {
      const v = p.querySelectorAll("[data-ashlar-date-dict]");
      for (let w = 0; w < v.length; w++) {
        const b = v[w].getAttribute("data-ashlar-date-dict");
        if (b) {
          const S = Hn(v[w], "data-ashlar-date-dict-key");
          S["months-long"] && (S.monthsLong = S["months-long"].split(",").map((C) => C.trim())), S["months-short"] && (S.monthsShort = S["months-short"].split(",").map((C) => C.trim())), Gr(b, S);
        }
      }
    }
    const E = document.createElement("span");
    E.setAttribute("data-ashlar-date-field", ""), f.parentNode.insertBefore(E, f), E.appendChild(f), this._wrapper = E;
    const T = document.createElement("input");
    T.type = "hidden", T.name = c, f.removeAttribute("name"), f.hasAttribute("data-ashlar-fill-as") && T.setAttribute("data-ashlar-fill-as", f.getAttribute("data-ashlar-fill-as")), f.insertAdjacentElement("afterend", T), this._hidden = T;
    const L = document.createElement("input");
    L.type = "date", L.tabIndex = -1, L.setAttribute("tabindex", "-1"), L.setAttribute("aria-hidden", "true"), L.setAttribute("aria-label", f.getAttribute("data-ashlar-date-label") || "Date picker"), L.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", T.insertAdjacentElement("afterend", L), this._picker = L, f.type = "text";
    const A = document.createElement("button");
    if (A.type = "button", A.setAttribute("aria-label", f.getAttribute("data-ashlar-date-label") || "Open date picker"), A.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', L.insertAdjacentElement("afterend", A), this._btn = A, this._lastISO = "", this._formReset = he(f, function() {
      const v = y.dom.value;
      if (v) {
        const w = et(v) || Wt(v);
        if (w) {
          const b = zt(w);
          d(y, b, w);
          return;
        }
      }
      s(y);
    }), oe(T, o, {
      set: function(v, w) {
        if (w(v), v && v !== "") {
          const b = et(v);
          b && d(y, v, b);
        } else v === "" && s(y);
      }
    }), oe(f, o, {
      get: function() {
        return o.get.call(f);
      },
      set: function(v, w) {
        if (y._isFormatting) {
          w(v);
          return;
        }
        if (!v || v === "") {
          w(""), s(y);
          return;
        }
        const b = et(v) || Wt(v);
        if (b) {
          const S = zt(b), C = f.getAttribute(t) || "", R = Z(f), k = xt(R), I = ve(b, C, R, k);
          w(I), d(y, S, b, I);
        } else
          w(String(v)), s(y);
      }
    }), this._onPickerChange = function() {
      const v = L.value;
      if (v) {
        const w = et(v);
        w && d(y, v, w);
      } else
        s(y);
    }, L.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const v = y.dom.value.trim();
      if (v === "") {
        y._lastISO !== "" && s(y);
        return;
      }
      if (y._lastISO) {
        const b = et(y._lastISO);
        if (b) {
          const S = y.dom.getAttribute(t) || "", C = Z(y.dom), R = xt(C);
          if (v === ve(b, S, C, R)) return;
        }
      }
      const w = Wt(v);
      if (w) {
        const b = zt(w);
        d(y, b, w);
      } else if (y._lastISO) {
        const b = et(y._lastISO);
        b && y._displayFormatted(b);
      } else
        y.dom.value = "";
    }, f.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      y._openPicker();
    }, A.addEventListener("click", this._onBtnClick), h && h !== "") {
      const v = et(h);
      v && d(y, h, v);
    }
    return this;
  }
  m.prototype._initTextElement = function() {
    const f = this.dom;
    let y = f.getAttribute("data-ashlar-value");
    const h = f.getAttribute("data-ashlar-date"), c = f.getAttribute("datetime");
    let p = null;
    c !== null && c !== "" ? p = c : h !== null && h !== "" && h !== "true" && !u(h) && (p = h);
    const E = this._autoValue && y !== null && y === this._mirrorValue;
    E && (p !== null || f.textContent !== this._formattedText) && (y = null);
    let T = null;
    f.tagName === "TIME" && c !== null && c !== "" ? T = c : y !== null && y !== "" ? T = y : p !== null ? T = p : T = f.textContent.trim();
    const L = et(T) || Wt(T);
    if (L && !isNaN(L.getTime())) {
      const A = zt(L);
      this._rawValue = A, f.tagName !== "TIME" && (!f.hasAttribute("data-ashlar-value") || E) && (this._autoValue = !0, this._mirrorValue = A, f.getAttribute("data-ashlar-value") !== A && f.setAttribute("data-ashlar-value", A)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, m.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const f = et(this._rawValue);
      if (f) {
        let h = this.dom.getAttribute("data-ashlar-date-format");
        if (!h) {
          const T = this.dom.getAttribute("data-ashlar-date");
          T && u(T) && (h = T);
        }
        const c = Z(this.dom), p = xt(c), E = ve(f, h || "medium", c, p);
        this._formattedText = E, this.dom.textContent !== E && (this.dom.textContent = E);
      }
    }
  }, m.prototype._openPicker = function() {
    if (typeof this._picker.showPicker == "function")
      try {
        this._picker.showPicker();
      } catch {
        this._picker.click();
      }
    else
      this._picker.click();
  }, m.prototype._setHiddenRaw = function(f) {
    o.set.call(this._hidden, f);
  }, m.prototype._displayFormatted = function(f) {
    const y = this.dom.getAttribute(t) || "", h = Z(this.dom), c = xt(h);
    this._isFormatting = !0, this.dom.value = ve(f, y, h, c), this._isFormatting = !1;
  }, Object.defineProperty(m.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : o.get.call(this._hidden);
    },
    set: function(f) {
      if (this.isTextElement) {
        if (!f || f === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const h = et(f) || Wt(f);
        if (!h) return;
        const c = zt(h);
        this._rawValue = c, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", c) : this.dom.setAttribute("data-ashlar-value", c), this._formatTextContent();
        return;
      }
      if (!f || f === "") {
        s(this);
        return;
      }
      const y = et(f);
      y && d(this, f, y);
    }
  }), Object.defineProperty(m.prototype, "date", {
    get: function() {
      const f = this.value;
      return f ? et(f) : null;
    },
    set: function(f) {
      if (!f || !(f instanceof Date) || isNaN(f.getTime())) {
        this.value = "";
        return;
      }
      this.value = zt(f);
    }
  }), Object.defineProperty(m.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), m.prototype.destroy = function() {
    if (this.dom[e] !== this || this._destroyed) return;
    if (this._destroyed = !0, r.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._formReset.dispose(), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const f = this.value, y = this._hidden.name;
    if (this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper) {
      const h = this._wrapper, c = this.dom;
      this._wrapper = null, jn(function() {
        h.contains(c) && h.parentNode && h.parentNode.insertBefore(c, h), h.remove();
      });
    }
    delete this.dom.value, this.dom.name = y, this.dom.type = "date", f && (this.dom.value = f), delete this.dom[e];
  };
  function _(f) {
    const y = f[e];
    !y || !y.isTextElement || f.textContent !== y._formattedText && (y._autoValue && f.removeAttribute("data-ashlar-value"), y._initTextElement());
  }
  j(t, e, m, "ashlar-date", {
    attributes: a,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: _
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: i, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: Nt, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = J(n);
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
  function o(d) {
    return this.dom = d, Y(this, d, a), this.activeClass = d.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  o.prototype.update = function() {
    if (!this.activeClass || $(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, l = u(r), g = [];
    for (const m of s) {
      const _ = m.getAttribute("href");
      if (!_ || _ === "#" || _.startsWith("#") || _.startsWith("javascript:") || _.startsWith("mailto:") || _.startsWith("tel:")) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      if (m.hostname && m.hostname !== window.location.hostname) {
        m.classList.remove(this.activeClass), m.removeAttribute("aria-current");
        continue;
      }
      const f = u(_), y = f === l, h = !this.exact && f !== "/" && l.startsWith(f + "/");
      y || h ? (m.classList.add(this.activeClass), m.setAttribute("aria-current", "page"), g.push(m)) : (m.classList.remove(this.activeClass), m.removeAttribute("aria-current"));
    }
    q(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: g });
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const d = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    d !== -1 && history._ashlarNavCallbacks.splice(d, 1), delete this.dom[e];
  };
  function u(d) {
    try {
      return new URL(d, window.location.href).pathname.replace(/\/$/, "") || "/";
    } catch {
      return d.replace(/\/$/, "") || "/";
    }
  }
  function i(d, s) {
    const r = d[e];
    if (r) {
      if (s === t) {
        if (!d.hasAttribute(t)) {
          r.destroy();
          return;
        }
        const l = r.activeClass, g = d.getAttribute(t) || "active";
        if (l !== g) {
          const m = d.querySelectorAll("a");
          for (const _ of m)
            l && _.classList.remove(l);
          r.activeClass = g;
        }
      }
      r.update();
    }
  }
  j(t, e, o, "ashlar-nav", {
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
  function e(i, d) {
    const s = i.getAttribute("data-ashlar-persist"), r = s !== null && s !== "" ? s : i.id;
    return r ? i.getAttribute("data-ashlar-persist-scope") === "page" ? "ashlar:" + r + ":" + t() + ":" + d : "ashlar:" + r + ":" + d : (K('[ashlar-persist] Element requires id or data-ashlar-persist="key"', i), null);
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
  function u(i, d) {
    const s = window.Ashlar && window.Ashlar._attrRegistry, r = s && s.persist || [];
    let l = null;
    for (let f = 0; f < r.length; f++)
      if (r[f].selector === d) {
        l = r[f];
        break;
      }
    if (!l) return;
    const g = l.persist;
    if (o.has(g.attr) || (o.add(g.attr), Pt([g.attr], function(f, y) {
      if (!f.hasAttribute("data-ashlar-persist") || g.hashActive && g.hashActive(f)) return;
      const h = e(f, y);
      if (!h || !a()) return;
      const c = f.getAttribute(y);
      try {
        c === null ? localStorage.removeItem(h) : localStorage.setItem(h, c);
      } catch {
      }
    })), g.hashActive && g.hashActive(i)) return;
    const m = e(i, g.attr);
    if (!m || !a()) return;
    const _ = localStorage.getItem(m);
    _ !== null && i.setAttribute(g.attr, _);
  }
  di(u);
})();
function br(t, e, n, a) {
  const o = (t || "").toLowerCase().trim();
  if (o) return o;
  if ((e || "").toUpperCase() !== "A") return "";
  const u = n || "";
  if (!u.startsWith("#")) return "";
  const i = u.slice(1);
  if (!i) return "";
  const d = i.split("&"), s = (a || "").toLowerCase().trim();
  if (s)
    for (const g of d) {
      const m = g.indexOf(":");
      if (m > 0 && g.slice(0, m).toLowerCase().trim() === s)
        return g.slice(m + 1).toLowerCase().trim();
    }
  const r = d[d.length - 1] || "", l = r.indexOf(":");
  return (l > 0 ? r.slice(l + 1) : r).toLowerCase().trim();
}
function wr(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (u) => (u.tagName || "").toUpperCase() === "A" && (u.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, o = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !o ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!o,
    warning: null
  };
}
function vr(t, e, n) {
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
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: Nt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, u = J(o);
  function i(s) {
    return this.dom = s, Y(this, s, u), this.activeKey = null, d.call(this), this;
  }
  function d() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const s = this.tabs.map((g) => ({
      tagName: g.tagName,
      href: g.getAttribute("href")
    })), r = wr(s, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? K('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && K("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const g of this.tabs) {
      const m = br(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), this.nsKey);
      m ? this.mapTabs[m] = g : K('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', g);
    }
    for (const g of this.panels) {
      const m = (g.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      m && (this.mapPanels[m] = g);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const l = this;
    this._clickHandlers = [];
    for (const g of this.tabs) {
      if (g[e + "Trigger"]) continue;
      const m = function(_) {
        const f = g.tagName === "A";
        if (!f && (_.ctrlKey || _.metaKey || _.button === 1)) return;
        const y = br(g.getAttribute("data-ashlar-tab"), g.tagName, g.getAttribute("href"), l.nsKey);
        y && (f && !Vn(_) || (l.hashEnabled ? rt(l.nsKey) === y ? l.dom.setAttribute("data-ashlar-tabs-active", y) : ut(l.nsKey, y) : l.dom.setAttribute("data-ashlar-tabs-active", y)));
      };
      g.addEventListener("click", m), g[e + "Trigger"] = m, l._clickHandlers.push({ el: g, handler: m });
    }
    if (this._onRequestSelect = function(g) {
      const m = g.detail && (g.detail.key || g.detail.tab);
      m && l.select(m);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!l.hashEnabled) return;
      const g = rt(l.nsKey);
      l.dom.setAttribute("data-ashlar-tabs-active", g !== null ? g : l.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const g = vr(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", g);
    }
  }
  i.prototype.select = function(s) {
    const r = (s + "").toLowerCase().trim();
    r && (this.hashEnabled ? rt(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : ut(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(s) {
    var l;
    if (s = vr(s, Object.keys(this.mapPanels), this.defaultKey), s === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && $(this.dom, "ashlar-tabs:before-change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && rt(this.nsKey) !== r && ut(this.nsKey, r));
      return;
    }
    this.activeKey = s;
    for (const g in this.mapTabs) {
      const m = this.mapTabs[g];
      g === s ? (m.hasAttribute("data-ashlar-active") || m.setAttribute("data-ashlar-active", ""), m.getAttribute("aria-selected") !== "true" && m.setAttribute("aria-selected", "true")) : (m.hasAttribute("data-ashlar-active") && m.removeAttribute("data-ashlar-active"), m.getAttribute("aria-selected") !== "false" && m.setAttribute("aria-selected", "false"));
    }
    for (const g in this.mapPanels) {
      const m = this.mapPanels[g], _ = g === s;
      m.hidden !== !_ && (m.hidden = !_), m.classList.contains("hidden") !== !_ && m.classList.toggle("hidden", !_);
      const f = _ ? "false" : "true";
      m.getAttribute("aria-hidden") !== f && m.setAttribute("aria-hidden", f);
    }
    if (this.autoFocus) {
      const g = (l = this.mapPanels[s]) == null ? void 0 : l.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      g && setTimeout(() => g.focus({ preventScroll: !0 }), 0);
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
  }, j(t, e, i, "ashlar-tabs", {
    attributes: o,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(s) {
        const r = Array.from(s.querySelectorAll("[data-ashlar-tab]")).map(function(g) {
          return { tagName: g.tagName, href: g.getAttribute("href") };
        }), l = (s.getAttribute("data-ashlar-tabs-key") || s.id || "").toLowerCase().trim();
        return wr(r, l).hashEnabled;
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
  }, u = /* @__PURE__ */ new Set();
  let i = null;
  function d(_, f) {
    return f === "open" ? "open" : f === "close" || _ === "open" ? "close" : "open";
  }
  function s() {
    i || (i = function(_) {
      if (Ot(_)) return;
      const f = _.target.closest("[" + n + "]");
      if (!f || Mn(f)) return;
      const y = f.getAttribute(n);
      if (!y) return;
      const h = document.getElementById(y);
      if (!h || !h[e]) return;
      _.preventDefault();
      const c = f.getAttribute(a) || "toggle", p = h.getAttribute(t);
      h.setAttribute(t, d(p, c));
    }, document.addEventListener("click", i));
  }
  function r() {
    u.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function l(_, f) {
    if (!_ || !_.id) return;
    const y = document.querySelectorAll(
      "[" + n + '="' + _.id + '"]'
    );
    for (let h = 0; h < y.length; h++)
      y[h].setAttribute("aria-expanded", f ? "true" : "false");
  }
  function g(_) {
    this.dom = _;
    const f = this;
    return this._onRequestOpen = function() {
      f.open();
    }, this._onRequestClose = function() {
      f.close();
    }, this._onRequestToggle = function() {
      f.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = _.getAttribute(t) === "open", this.isOpen && _.classList.add("open"), l(_, this.isOpen), u.add(this), s(), this;
  }
  g.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, g.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, g.prototype.toggle = function() {
    const _ = this.dom.getAttribute(t);
    this.dom.setAttribute(t, d(_, "toggle"));
  }, g.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), u.delete(this), delete this.dom[e], r());
  };
  function m(_) {
    const f = _[e];
    if (!f) return;
    const h = _.getAttribute(t) === "open";
    if (h !== f.isOpen)
      if (h) {
        if ($(_, "ashlar-toggle:before-open", { target: _ }).defaultPrevented) {
          _.setAttribute(t, "close");
          return;
        }
        f.isOpen = !0, _.classList.add("open"), l(_, !0), q(_, "ashlar-toggle:open", { target: _ });
      } else {
        if ($(_, "ashlar-toggle:before-close", { target: _ }).defaultPrevented) {
          _.setAttribute(t, "open");
          return;
        }
        f.isOpen = !1, _.classList.remove("open"), l(_, !1), q(_, "ashlar-toggle:close", { target: _ });
      }
  }
  j(t, e, g, "ashlar-toggle", {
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
    return this.dom = o, this._onToggleOpen = function(u) {
      if (!u.detail || !u.detail.target || u.detail.target.closest("[data-ashlar-accordion]") !== o) return;
      const i = o.querySelectorAll("[data-ashlar-toggle]");
      for (const d of i)
        d !== u.detail.target && d.closest("[data-ashlar-accordion]") === o && d.getAttribute("data-ashlar-toggle") === "open" && d.setAttribute("data-ashlar-toggle", "close");
      q(o, "ashlar-accordion:change", { target: u.detail.target });
    }, o.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
  }
  a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:open", this._onToggleOpen), delete this.dom[e]);
  }, j(t, e, a, "ashlar-accordion", {
    attributes: n
  });
})();
const Ae = typeof Symbol == "function" ? Symbol.for("ashlar.floatingStack") : "__ashlarFloatingStack__", re = "data-ashlar-floating-stacked", Ar = { stack: [], escHandler: null };
function Ye() {
  if (typeof window > "u") return Ar;
  try {
    return (!Object.prototype.hasOwnProperty.call(window, Ae) || !window[Ae]) && (window[Ae] = { stack: [], escHandler: null }), window[Ae];
  } catch {
    return Ar;
  }
}
function Er() {
  if (typeof document > "u") return [];
  try {
    return Array.from(document.querySelectorAll("dialog:modal"));
  } catch {
    return [];
  }
}
function In(t, e) {
  return !e || !t ? !1 : typeof t.composedPath == "function" ? t.composedPath().indexOf(e) !== -1 : typeof e.contains == "function" && e.contains(t.target);
}
function Yn(t, e) {
  if (!t || !e || !In(e, t)) return !1;
  if (e.target !== t || !e.isTrusted || !(e.detail > 0)) return !0;
  const n = t.getBoundingClientRect();
  return e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
}
function Ba(t) {
  if (!t) return [];
  const e = Ye(), n = /* @__PURE__ */ new Set([t]), a = [t];
  for (; a.length > 0; ) {
    const o = a.shift();
    for (let u = 0; u < e.stack.length; u++) {
      const i = e.stack[u];
      if (n.has(i)) continue;
      const d = typeof i.getTrigger == "function" ? i.getTrigger() : null;
      !!(o.panel && i.panel && o.panel.contains && o.panel.contains(i.panel) || o.host && i.host && o.host.contains && o.host.contains(i.host) || d && (o.panel && o.panel.contains && o.panel.contains(d) || o.host && o.host.contains && o.host.contains(d))) && (n.add(i), a.push(i));
    }
  }
  return n.delete(t), n.size === 0 ? [] : e.stack.filter(function(o) {
    return n.has(o);
  });
}
function Ua(t, e) {
  const n = Ba(t);
  for (let a = 0; a < n.length; a++) {
    const o = n[a];
    if (Yn(o.panel, e)) return !0;
    const u = typeof o.getTrigger == "function" ? o.getTrigger() : null;
    if (u && In(e, u) || o.host && o.host !== o.panel && e.target !== o.panel && In(e, o.host)) return !0;
  }
  return !1;
}
function Ha(t) {
  const e = Ba(t);
  for (let n = e.length - 1; n >= 0; n--)
    typeof e[n].onAncestorClose == "function" && e[n].onAncestorClose();
}
function za() {
  const t = Ye();
  let e = 0;
  for (let n = 0; n < t.stack.length; n++) {
    const a = t.stack[n] && t.stack[n].panel;
    !a || !a.isConnected || (e === 0 ? a.hasAttribute(re) && a.removeAttribute(re) : a.hasAttribute(re) || a.setAttribute(re, ""), e++);
  }
}
function Wa(t) {
  if (!t) return;
  const e = Ye();
  t.modalsAtOpen = new Set(Er());
  const n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), e.stack.push(t), za(), !e.escHandler && typeof document < "u" && (e.escHandler = function(a) {
    if (a.key !== "Escape" || a.defaultPrevented || a.isComposing || e.stack.length === 0) return;
    const o = e.stack[e.stack.length - 1];
    Er().some(function(d) {
      return !(o.modalsAtOpen && o.modalsAtOpen.has(d));
    }) || (a.preventDefault(), typeof o.onEscape == "function" && o.onEscape());
  }, document.addEventListener("keydown", e.escHandler));
}
function ze(t) {
  const e = Ye(), n = e.stack.indexOf(t);
  n !== -1 && e.stack.splice(n, 1), t && t.panel && typeof t.panel.removeAttribute == "function" && t.panel.removeAttribute(re), za(), e.stack.length === 0 && e.escHandler && typeof document < "u" && (document.removeEventListener("keydown", e.escHandler), e.escHandler = null);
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
  }, o = J(a);
  function u(i) {
    this.dom = i, Y(this, i, o), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const d = this;
    return this._overlayEntry = this.toggleEl ? {
      panel: this.toggleEl,
      host: i,
      getTrigger: function() {
        return d.triggerBtn;
      },
      onEscape: function() {
        d.toggleEl && d.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (d._dismissReason = "escape", d.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          d.toggleEl && d.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (d._dismissReason = null);
        }));
      },
      onAncestorClose: function() {
        d.toggleEl && d.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (d._dismissReason = "ancestor", d.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
          d.toggleEl && d.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (d._dismissReason = null);
        }));
      }
    } : null, this._onRequestOpen = function() {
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
      if (s.key === "Tab") {
        r && (d.triggerBtn && d.triggerBtn.focus(), d.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      if (!r && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        if (d._getMenuItems().length === 0) return;
        s.preventDefault(), d.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const m = d._getMenuItems().filter(pt);
          m.length > 0 && d._focusItem(m, s.key === "ArrowDown" ? 0 : m.length - 1);
        }, 0);
        return;
      }
      const l = d._getMenuItems().filter(pt);
      if (l.length === 0 || !r) return;
      const g = l.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const m = g < l.length - 1 ? g + 1 : 0;
        d._focusItem(l, m);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const m = g > 0 ? g - 1 : l.length - 1;
        d._focusItem(l, m);
      } else s.key === "Home" ? (s.preventDefault(), d._focusItem(l, 0)) : s.key === "End" && (s.preventDefault(), d._focusItem(l, l.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onNativeToggle = function(s) {
      s.target === d.toggleEl && s.newState === "closed" && d.toggleEl.getAttribute("data-ashlar-toggle") === "open" && d.toggleEl.setAttribute("data-ashlar-toggle", "close");
    }, this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== d.toggleEl || (d._dismissReason = null, d.triggerBtn && d.triggerBtn.setAttribute("aria-expanded", "true"), typeof d.toggleEl.showPopover == "function" && d.toggleEl.isConnected && !d.toggleEl.matches(":popover-open") && d.toggleEl.showPopover(), d._initMenuAria(), d._reposition(), d._addOutsideClickListener(), d._addScrollRepositionListener(), d._addResizeCloseListener(), Wa(d._overlayEntry), q(i, "ashlar-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      if (!s.detail || s.detail.target !== d.toggleEl) return;
      const r = d._dismissReason;
      d._dismissReason = null;
      const l = typeof document < "u" ? document.activeElement : null;
      Ha(d._overlayEntry);
      const g = !!(l && (d.toggleEl && d.toggleEl.contains(l) || l === document.body));
      d.triggerBtn && d.triggerBtn.setAttribute("aria-expanded", "false"), d._removeOutsideClickListener(), d._removeScrollRepositionListener(), d._removeResizeCloseListener(), d.toggleEl.style.top = "", d.toggleEl.style.left = "", d.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof d.toggleEl.hidePopover == "function" && d.toggleEl.matches(":popover-open") && d.toggleEl.hidePopover(), ze(d._overlayEntry), !d._destroying && r !== "outside" && r !== "ancestor" && r !== "resize" && (r === "escape" || g) && d.triggerBtn && d.triggerBtn.isConnected && pt(d.triggerBtn) && d.triggerBtn.focus(), q(i, "ashlar-dropdown:close", { target: s.detail.target });
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.addEventListener("toggle", this._onNativeToggle)), this;
  }
  u.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const s of i)
      s.closest("[data-ashlar-dropdown-menu]") === this.toggleEl && !s.closest("[data-ashlar-popover]") && s.setAttribute("role", "none");
    const d = this._getMenuItems();
    for (let s = 0; s < d.length; s++)
      d[s].setAttribute("role", "menuitem"), d[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, u.prototype._getMenuItems = function() {
    if (!this.toggleEl) return [];
    const i = this.toggleEl;
    return Array.from(i.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')).filter(function(d) {
      return d.closest("[data-ashlar-dropdown-menu]") === i && !d.closest("[data-ashlar-popover]");
    });
  }, u.prototype._focusItem = function(i, d) {
    for (let s = 0; s < i.length; s++)
      i[s].setAttribute("tabindex", s === d ? "0" : "-1");
    i[d] && i[d].focus();
  }, u.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), d = En(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, l = Ue(i, d, r, s), g = l.top + "px", m = l.left + "px";
    this.toggleEl.style.top !== g && (this.toggleEl.style.top = g), this.toggleEl.style.left !== m && (this.toggleEl.style.left = m), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== l.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", l.placement);
  }, u.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(d) {
      i.dom.contains(d.target) && d.target !== i.toggleEl && !(i.toggleEl && i.toggleEl.contains(d.target)) || Yn(i.toggleEl, d) || Ua(i._overlayEntry, d) || i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "outside", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = null);
      }));
    }, i._docClickTimeout = setTimeout(function() {
      i._docClickTimeout = null, document.addEventListener("click", i._boundDocClick);
    }, 0);
  }, u.prototype._removeOutsideClickListener = function() {
    this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null);
  }, u.prototype._addScrollRepositionListener = function() {
    const i = this;
    this._scrollRepositionRaf = null, this._boundScrollReposition = function() {
      i._scrollRepositionRaf || (i._scrollRepositionRaf = requestAnimationFrame(function() {
        i._scrollRepositionRaf = null, i._reposition();
      }));
    }, window.addEventListener("scroll", this._boundScrollReposition, { passive: !0, capture: !0 });
  }, u.prototype._removeScrollRepositionListener = function() {
    this._scrollRepositionRaf && (cancelAnimationFrame(this._scrollRepositionRaf), this._scrollRepositionRaf = null), this._boundScrollReposition && (window.removeEventListener("scroll", this._boundScrollReposition, { capture: !0 }), this._boundScrollReposition = null);
  }, u.prototype._addResizeCloseListener = function() {
    const i = this;
    this._boundResizeClose = function() {
      i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = "resize", i.toggleEl.setAttribute("data-ashlar-toggle", "close"), queueMicrotask(function() {
        i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && (i._dismissReason = null);
      }));
    }, window.addEventListener("resize", this._boundResizeClose);
  }, u.prototype._removeResizeCloseListener = function() {
    this._boundResizeClose && (window.removeEventListener("resize", this._boundResizeClose), this._boundResizeClose = null, this._dismissReason = null, this._destroying = !1);
  }, u.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.removeEventListener("keydown", this._onKeydown), this._removeOutsideClickListener(), this._removeScrollRepositionListener(), this._removeResizeCloseListener(), this._overlayEntry && ze(this._overlayEntry), this.toggleEl && typeof this.toggleEl.hidePopover == "function" && this.toggleEl.matches(":popover-open") && this.toggleEl.hidePopover(), this.toggleEl && (this.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), this.toggleEl.removeEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.removeEventListener("ashlar-toggle:close", this._onToggleClose), this.toggleEl.removeEventListener("toggle", this._onNativeToggle)), delete this.dom[e]);
  }, j(t, e, u, "ashlar-dropdown", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-popover", e = "ashlarPopover", n = "data-ashlar-popover-for", a = "data-ashlar-popover-position";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: d, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" },
    "data-ashlar-floating-stacked": { type: "marker", description: "Runtime marker applied to stacked floating overlays to suppress duplicate top-layer backdrops" }
  };
  function u(s) {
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
      const g = l.detail && l.detail.trigger ? l.detail.trigger : null;
      r.open(g);
    }, this._onRequestClose = function() {
      r.close();
    }, this._onRequestToggle = function(l) {
      const g = l.detail && l.detail.trigger ? l.detail.trigger : null;
      r.toggle(g);
    }, this._onNativeToggle = function(l) {
      l.target === r.dom && l.newState === "closed" && r.isOpen && (r._applyClose(), r.dom.setAttribute(t, "closed"));
    }, s.addEventListener("ashlar-popover:request-open", this._onRequestOpen), s.addEventListener("ashlar-popover:request-close", this._onRequestClose), s.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), s.addEventListener("toggle", this._onNativeToggle), s.hasAttribute("tabindex") || s.setAttribute("tabindex", "-1"), s.hasAttribute("role") || s.setAttribute("role", "dialog"), s.hasAttribute("popover") || s.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  u.prototype.open = function(s) {
    this.isOpen || (this.trigger = s || null, this.dom.setAttribute(t, "open"));
  }, u.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, u.prototype.toggle = function(s) {
    this.isOpen ? this.close() : this.open(s);
  }, u.prototype._applyOpen = function(s) {
    this.isOpen = !0, this._dismissReason = null, s && (this.trigger = s), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.isConnected && !this.dom.matches(":popover-open") && this.dom.showPopover();
    const r = En(this.dom);
    if (this.trigger) {
      const _ = this.trigger.getBoundingClientRect(), f = this.dom.getAttribute(a) || "bottom", y = Ue(_, r, f, 8);
      this.dom.style.top = y.top + "px", this.dom.style.left = y.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", y.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const l = this, g = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), m = Array.prototype.find.call(g, function(_) {
      return _.closest("[data-ashlar-popover]") === l.dom && pt(_);
    });
    m ? m.focus() : this.dom.focus(), this._boundDocClick = function(_) {
      Yn(l.dom, _) || l.trigger && l.trigger.contains(_.target) || Ua(l._overlayEntry, _) || (l._dismissReason = "outside", l.close());
    }, l._docClickTimeout = setTimeout(function() {
      l._docClickTimeout = null, document.addEventListener("click", l._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!l.trigger || !document.contains(l.dom)) return;
      const _ = l.trigger.getBoundingClientRect(), f = En(l.dom), y = l.dom.getAttribute(a) || "bottom", h = Ue(_, f, y, 8), c = h.top + "px", p = h.left + "px";
      l.dom.style.top !== c && (l.dom.style.top = c), l.dom.style.left !== p && (l.dom.style.left = p), l.dom.getAttribute("data-ashlar-popover-placement") !== h.placement && l.dom.setAttribute("data-ashlar-popover-placement", h.placement);
    }, this._boundReposition = function() {
      l._repositionRaf || (l._repositionRaf = requestAnimationFrame(function() {
        l._repositionRaf = null, l._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), Wa(this._overlayEntry), q(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, u.prototype._applyClose = function() {
    const s = this._dismissReason;
    this._dismissReason = null;
    const r = typeof document < "u" ? document.activeElement : null;
    this.isOpen = !1, Ha(this._overlayEntry), this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false");
    const l = !!(r && (this.dom.contains(r) || r === document.body));
    typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover(), ze(this._overlayEntry), !this._destroying && s !== "outside" && s !== "ancestor" && (s === "escape" || l) && (this.trigger && this.trigger.isConnected && pt(this.trigger) ? this.trigger.focus() : this._previousFocus && this._previousFocus.isConnected && pt(this._previousFocus) && this._previousFocus.focus()), this._previousFocus = null, q(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, u.prototype.destroy = function() {
    this.dom[e] && (this._destroying = !0, this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen ? this._applyClose() : ze(this._overlayEntry), delete this.dom[e]);
  };
  function i(s) {
    this.dom = s;
    const r = s.getAttribute(n);
    return s.setAttribute("aria-haspopup", "dialog"), s.setAttribute("aria-expanded", "false"), s.setAttribute("aria-controls", r), this._onClick = function(l) {
      if (l.ctrlKey || l.metaKey || l.button === 1) return;
      l.preventDefault();
      const g = document.getElementById(r);
      if (!g) return;
      g[e] && (g[e].trigger = s);
      const m = g.getAttribute(t);
      g.setAttribute(t, m === "open" ? "closed" : "open");
    }, s.addEventListener("click", this._onClick), this;
  }
  i.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function d(s) {
    const r = s[e];
    if (!r) return;
    const g = s.getAttribute(t) === "open";
    if (g !== r.isOpen)
      if (g) {
        if ($(s, "ashlar-popover:before-open", {
          popoverId: s.id,
          target: s,
          trigger: r.trigger
        }).defaultPrevented) {
          s.setAttribute(t, "closed");
          return;
        }
        r._applyOpen(r.trigger);
      } else {
        if ($(s, "ashlar-popover:before-close", {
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
  j(t, e, u, "ashlar-popover", {
    attributes: o
  }), j(n, e + "Trigger", i, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", o = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const u = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, d = null, s = null, r = null, l = null, g = null, m = null;
  function _() {
    return d && d.parentNode || (d = document.getElementById(o), d || (d = document.createElement("div"), d.id = o, document.body.appendChild(d)), d.hasAttribute("popover") || d.setAttribute("popover", "manual")), d;
  }
  function f() {
    m || (m = function(E) {
      E.key === "Escape" && c();
    }, document.addEventListener("keydown", m));
  }
  function y() {
    m && (document.removeEventListener("keydown", m), m = null);
  }
  function h(E) {
    if (r === E) return;
    c();
    const T = E.getAttribute(e) || E.getAttribute("title");
    if (!T) return;
    _(), typeof d.showPopover == "function" && d.showPopover(), E.hasAttribute("title") && (l = E.getAttribute("title"), E.removeAttribute("title"));
    const L = E.getAttribute("aria-describedby");
    L ? g = L : g = null;
    const A = document.createElement("div");
    A.className = "ashlar-tooltip", A.textContent = T, E[a + "Uid"] || (i += 1, E[a + "Uid"] = "ashlar-tooltip-" + i), A.id = E[a + "Uid"], d.appendChild(A);
    const v = A.offsetWidth, w = A.offsetHeight, b = E.getBoundingClientRect(), S = E.getAttribute(n) || "top", C = Ue(b, { width: v, height: w }, S, 6);
    A.style.top = C.top + "px", A.style.left = C.left + "px", A.setAttribute("data-ashlar-tooltip-placement", C.placement), g ? E.setAttribute("aria-describedby", g + " " + A.id) : E.setAttribute("aria-describedby", A.id), s = A, r = E, f();
  }
  function c() {
    if (!s) {
      y();
      return;
    }
    r && (g !== null ? r.setAttribute("aria-describedby", g) : r.removeAttribute("aria-describedby"), g = null, l !== null && r.setAttribute("title", l)), l = null, s.parentNode && s.parentNode.removeChild(s), s = null, r = null, d && typeof d.hidePopover == "function" && d.matches(":popover-open") && d.hidePopover(), y();
  }
  function p(E) {
    return this.dom = E, E.hasAttribute("data-ashlar-tooltip-enhanced") || (E.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      h(E);
    }, this._onLeave = function() {
      r === E && !E.contains(document.activeElement) && c();
    }, this._onFocus = function() {
      h(E);
    }, this._onBlur = function() {
      r === E && !E.matches(":hover") && c();
    }, E.addEventListener("mouseenter", this._onEnter), E.addEventListener("mouseleave", this._onLeave), E.addEventListener("focus", this._onFocus, !0), E.addEventListener("blur", this._onBlur, !0), this;
  }
  p.prototype.destroy = function() {
    const E = this.dom;
    E.removeEventListener("mouseenter", this._onEnter), E.removeEventListener("mouseleave", this._onLeave), E.removeEventListener("focus", this._onFocus, !0), E.removeEventListener("blur", this._onBlur, !0), r === E && c(), this._addedEnhancedAttr && E.removeAttribute("data-ashlar-tooltip-enhanced"), delete E[a], delete E[a + "Uid"];
  }, j(
    "[" + t + "], [data-ashlar-tooltip-enhanced], [" + e + "][title]",
    a,
    p,
    "ashlar-tooltip",
    {
      attributes: u
    }
  );
})();
(function() {
  const t = "data-ashlar-toast", e = "ashlarToast", n = "ashlar-toast-item";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-toast": { type: "marker", description: "Initializes the toast notifications container" },
    "data-ashlar-toast-timeout": { prop: "timeoutDefault", type: "integer", read: Qt, fallback: 6e3, min: 500, description: "Default auto-dismiss timeout in ms" },
    "data-ashlar-toast-max": { prop: "max", type: "integer", read: Qt, fallback: 5, min: 1, description: "Maximum visible concurrent toast notifications" },
    "data-ashlar-toast-close": { type: "trigger", description: "Click dismiss trigger inside a toast item" },
    "data-ashlar-toast-item": { type: "marker", description: "Individual toast notification element" }
  }, o = J(a);
  function u(h) {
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
  function i(h) {
    if (!h || !(h instanceof HTMLElement)) return;
    if (h.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof h.hidePopover == "function" && h.matches(":popover-open"))
      try {
        h.hidePopover();
      } catch {
      }
  }
  function d(h) {
    this.dom = h, Y(this, h, o);
    const c = Array.from(h.querySelectorAll("[data-ashlar-toast-item]"));
    for (; c.length > this.max; ) h.removeChild(c.shift());
    for (const p of c) _(p, this);
    return c.length > 0 && u(h), this;
  }
  d.prototype.enqueue = function(h) {
    if (!h) return;
    const c = s(h, this.dom);
    if (!c) return;
    const p = Number.isFinite(h.timeout) ? h.timeout : this.timeoutDefault;
    l(this, c), p > 0 && (c._timer = setTimeout(() => g(c), p));
  }, d.prototype.clear = function() {
    for (const h of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      g(h);
  }, d.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const h of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        g(h);
      i(this.dom), delete this.dom[e];
    }
  };
  function s(h, c) {
    const p = ((h.type || "") + "").trim().toLowerCase(), E = it(c, n, "ashlar-toast");
    if (!E)
      return K('[ashlar-toast] Template "' + n + '" not found'), null;
    at(E, {
      type: p,
      title: h.title,
      message: typeof h.message == "string" ? h.message : void 0
    });
    const T = E.firstElementChild;
    if (!T) return null;
    T.hasAttribute("data-ashlar-toast-item") || T.setAttribute("data-ashlar-toast-item", ""), T.classList.add("ashlar-enter");
    const L = T.querySelector('[data-ashlar-field="message"]');
    L && r(L, h);
    const A = T.querySelector("[data-ashlar-toast-close]");
    return A && A.addEventListener("click", function() {
      g(T);
    }), T;
  }
  function r(h, c) {
    if (Array.isArray(c.message)) {
      const p = document.createElement("ul");
      for (const E of c.message) {
        const T = document.createElement("li");
        T.textContent = E, p.appendChild(T);
      }
      h.appendChild(p);
    }
    if (c.data && c.data.errors) {
      const p = document.createElement("ul");
      for (const E of Object.values(c.data.errors).flat()) {
        const T = document.createElement("li");
        T.textContent = E, p.appendChild(T);
      }
      h.appendChild(p);
    }
  }
  function l(h, c) {
    const p = Array.from(h.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; p.length >= h.max && p.length > 0; ) h.dom.removeChild(p.shift());
    h.dom.appendChild(c), u(h.dom), requestAnimationFrame(() => c.classList.remove("ashlar-enter"));
  }
  function g(h) {
    if (!h || !h.parentNode) return;
    const c = h.parentNode;
    clearTimeout(h._timer), h.classList.remove("ashlar-enter"), h.classList.add("ashlar-out"), setTimeout(() => {
      h.parentNode && (h.parentNode.removeChild(h), i(c));
    }, 200);
  }
  function m(h) {
    let c = h && h.container;
    return typeof c == "string" && (c = document.querySelector(c)), c instanceof HTMLElement || (c = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), c || null;
  }
  function _(h, c) {
    if (h._ashlarToastHydrated) return;
    h._ashlarToastHydrated = !0;
    const p = h.querySelector("[data-ashlar-toast-close]");
    p && p.addEventListener("click", function() {
      g(h);
    });
    const E = +(h.getAttribute("data-ashlar-toast-timeout") ?? c.timeoutDefault);
    E > 0 && (h._timer = setTimeout(function() {
      g(h);
    }, E));
  }
  function f(h) {
    const c = h.detail || {}, p = m(c);
    if (!p) {
      K("[ashlar-toast] No toast container found");
      return;
    }
    (p[e] || (p[e] = new d(p))).enqueue(c);
  }
  function y(h) {
    const c = h && h.detail || {};
    if (c.container) {
      const p = m(c);
      p && (p[e] || (p[e] = new d(p))).clear();
    } else {
      const p = document.querySelectorAll("[" + t + "]");
      for (const E of Array.from(p))
        (E[e] || (E[e] = new d(E))).clear();
    }
  }
  gt(function() {
    window.addEventListener("ashlar-toast:enqueue", f), window.addEventListener("ashlar-toast:clear", y), window.addEventListener("ashlar-modal:open", function() {
      const h = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const c of Array.from(h))
        c.querySelectorAll("[data-ashlar-toast-item]").length > 0 && u(c);
    });
  }, "ashlar-toast"), j(t, e, d, "ashlar-toast", {
    attributes: a
  });
})();
function os(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function Ka(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function ls(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = Ka(t.name), a = String(t.type || "").toLowerCase();
  return e.some((o) => {
    if (o.includes("/")) {
      if (o.endsWith("/*")) {
        const u = o.slice(0, -1);
        return a.startsWith(u);
      }
      return a === o;
    }
    return n === o;
  });
}
function cs(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, o = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], u = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(u, o.length - 1), d = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(d) + " " + o[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-upload": { prop: "uploadUrl", read: Q, type: "string", fallback: "", description: "Endpoint URL for file uploads" },
    "data-ashlar-upload-accept": { type: "string", description: "Comma-separated list of allowed file extensions or MIME types" },
    "data-ashlar-upload-delete": { prop: "deleteUrlPattern", read: Q, type: "string", fallback: "", description: "Endpoint URL pattern for deleting uploaded files" },
    "data-ashlar-upload-max-size": { prop: "maxSize", read: Qt, type: "integer", fallback: 0, min: 0, description: "Maximum allowed file size in bytes (0 for unlimited)" },
    "data-ashlar-upload-max-files": { prop: "maxFiles", read: Qt, type: "integer", fallback: 0, min: 0, description: "Maximum number of files allowed in upload queue (0 for unlimited)" },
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
  }, u = J(o);
  function i(r, l, g) {
    return cs(r, l, g);
  }
  function d() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function s(r) {
    this.dom = r, Y(this, r, u), this.dict = Hn(r, "data-ashlar-upload-dict"), this.locale = Z(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || K('[ashlar-upload] Missing <input type="file"> in container:', r);
    const l = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = os(l), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const l = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let m = 0; m < l.length; m++) {
      const _ = l[m], f = _.getAttribute("data-ashlar-upload-id"), y = "file-" + ++r.fileIdCounter;
      _.setAttribute("data-ashlar-upload-local-id", y);
      const h = _.querySelector('[data-ashlar-field="name"]'), c = _.querySelector('[data-ashlar-field="sizeText"]'), p = _.getAttribute("data-ashlar-upload-size"), E = p ? parseInt(p, 10) : null;
      r.uploadedFiles.set(y, {
        serverId: f || null,
        name: h ? h.textContent.trim() : "",
        size: E !== null && !isNaN(E) ? E : c ? c.textContent.trim() : ""
      });
    }
    const g = this.dom.querySelectorAll('input[type="hidden"]');
    for (let m = 0; m < g.length; m++) {
      const _ = g[m];
      if (_.name === r.idsFieldName && _.value && !Array.from(r.uploadedFiles.values()).some(function(y) {
        return String(y.serverId) === String(_.value);
      })) {
        const y = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(y, {
          serverId: _.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const r = this, l = this.dom.querySelectorAll('input[type="hidden"]');
    for (let g = 0; g < l.length; g++)
      l[g].name === r.idsFieldName && l[g].remove();
    for (const [, g] of this.uploadedFiles)
      if (g.serverId) {
        const m = document.createElement("input");
        m.type = "hidden", m.name = r.idsFieldName, m.value = g.serverId, r.dom.appendChild(m);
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
      const g = l.target.closest('[data-ashlar-upload-action="remove"]');
      if (!g || !r.list || !r.list.contains(g) || g.disabled) return;
      const m = g.closest("[data-ashlar-upload-item]");
      if (m) {
        const _ = m.getAttribute("data-ashlar-upload-local-id");
        _ && r.remove(_);
      }
    }, this._onRequestUpload = function(l) {
      l.detail && l.detail.files && r.upload(l.detail.files);
    }, this._onRequestRemove = function(l) {
      if (l.detail) {
        const g = l.detail.localId !== void 0 ? l.detail.localId : l.detail.serverId;
        g !== void 0 && r.remove(g);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(r) {
    const l = this, g = Array.from(r);
    for (let m = 0; m < g.length; m++) {
      const _ = g[m];
      if (l.maxFiles > 0 && l.uploadedFiles.size >= l.maxFiles) {
        q(l.dom, "ashlar-upload:invalid", {
          file: _,
          reason: "max-files"
        });
        continue;
      }
      if (!ls(_, l.allowedExts)) {
        q(l.dom, "ashlar-upload:invalid", {
          file: _,
          reason: "accept"
        });
        continue;
      }
      if (l.maxSize > 0 && _.size > l.maxSize) {
        q(l.dom, "ashlar-upload:invalid", {
          file: _,
          reason: "max-size"
        });
        continue;
      }
      $(l.dom, "ashlar-upload:before-upload", { file: _ }).defaultPrevented || l._uploadSingleFile(_);
    }
  }, s.prototype._uploadSingleFile = function(r) {
    const l = this, g = "file-" + ++l.fileIdCounter, m = Ka(r.name);
    let _ = null;
    if (this.list) {
      const p = it(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (p && (_ = p.firstElementChild, _)) {
        _.setAttribute("data-ashlar-upload-item", ""), _.setAttribute("data-ashlar-upload-local-id", g), _.setAttribute("data-ashlar-upload-ext", m), _.setAttribute("data-ashlar-upload-state", "uploading"), at(_, {
          name: r.name,
          sizeText: "0%",
          removeLabel: l.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const E = _.querySelector('[data-ashlar-upload-action="remove"]');
        E && (E.disabled = !0);
        const T = _.querySelector("[data-ashlar-progress]");
        T && T.setAttribute("data-ashlar-progress", "0"), l.list.appendChild(_);
      }
    }
    const f = new FormData();
    f.append(l.fileFieldName, r);
    const y = this.dom.querySelectorAll("input, select, textarea");
    for (let p = 0; p < y.length; p++) {
      const E = y[p];
      !E.name || E.name === l.idsFieldName || E.type === "file" || (E.type === "checkbox" || E.type === "radio") && !E.checked || f.append(E.name, E.value);
    }
    const h = new XMLHttpRequest();
    l.uploadedFiles.set(g, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: h
    }), h.upload.addEventListener("progress", function(p) {
      if (p.lengthComputable) {
        const E = Math.round(p.loaded / p.total * 100);
        if (_) {
          const T = _.querySelector("[data-ashlar-progress]");
          T && T.setAttribute("data-ashlar-progress", String(E)), at(_, { sizeText: E + "%" });
        }
        q(l.dom, "ashlar-upload:progress", {
          localId: g,
          file: r,
          percent: E,
          loaded: p.loaded,
          total: p.total
        });
      }
    }), h.addEventListener("load", function() {
      const p = l.uploadedFiles.get(g);
      if (p && delete p.xhr, h.status >= 200 && h.status < 300) {
        let E;
        try {
          E = JSON.parse(h.responseText);
        } catch (L) {
          c(l.dict.error || "Error", h.status, L);
          return;
        }
        const T = E.id || E.serverId;
        if (_) {
          _.removeAttribute("data-ashlar-upload-state"), T && _.setAttribute("data-ashlar-upload-id", String(T)), at(_, {
            sizeText: i(E.size || r.size, l.locale, l.dict),
            uploading: !1
          });
          const L = _.querySelector('[data-ashlar-upload-action="remove"]');
          L && (L.disabled = !1);
        }
        p && (p.serverId = T, p.size = E.size || r.size, p.name = E.name || r.name), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:uploaded", {
          localId: g,
          serverId: T,
          name: E.name || r.name,
          size: E.size || r.size,
          response: E
        });
      } else {
        let E = "";
        try {
          E = JSON.parse(h.responseText).message || "";
        } catch {
        }
        c(E, h.status, null);
      }
    }), h.addEventListener("error", function() {
      const p = l.uploadedFiles.get(g);
      p && delete p.xhr, c("", 0, null);
    });
    function c(p, E, T) {
      if (_) {
        _.setAttribute("data-ashlar-upload-state", "error"), at(_, {
          sizeText: l.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const L = _.querySelector('[data-ashlar-upload-action="remove"]');
        L && (L.disabled = !1);
      }
      q(l.dom, "ashlar-upload:error", {
        file: r,
        message: p,
        status: E,
        error: T
      });
    }
    l.uploadUrl ? (h.open("POST", l.uploadUrl), h.setRequestHeader("X-CSRF-TOKEN", d()), h.setRequestHeader("X-Requested-With", "XMLHttpRequest"), h.setRequestHeader("Accept", "application/json"), h.send(f)) : K("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, s.prototype.remove = function(r) {
    const l = this;
    let g = null, m = null;
    if (l.uploadedFiles.has(r))
      g = r, m = l.uploadedFiles.get(r);
    else
      for (const [h, c] of l.uploadedFiles)
        if (String(c.serverId) === String(r)) {
          g = h, m = c;
          break;
        }
    if (!g || !m || $(l.dom, "ashlar-upload:before-remove", {
      localId: g,
      serverId: m.serverId
    }).defaultPrevented) return;
    const f = l.list ? l.list.querySelector('[data-ashlar-upload-local-id="' + g + '"]') : null;
    if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), !m.serverId) {
      f && f.remove(), l.uploadedFiles.delete(g), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:removed", { localId: g, serverId: null });
      return;
    }
    let y = null;
    if (l.deleteUrlPattern ? y = l.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : l.uploadUrl && l.uploadUrl.includes("{id}") && (y = l.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), !y) {
      f && f.remove(), l.uploadedFiles.delete(g), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:removed", { localId: g, serverId: m.serverId });
      return;
    }
    f && (f.setAttribute("data-ashlar-upload-state", "deleting"), at(f, { deleting: !0 })), fetch(y, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": d(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(h) {
      h.ok ? (f && f.remove(), l.uploadedFiles.delete(g), l._syncHiddenInputs(), q(l.dom, "ashlar-upload:removed", {
        localId: g,
        serverId: m.serverId
      })) : (f && (f.removeAttribute("data-ashlar-upload-state"), at(f, { deleting: !1 })), q(l.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: h.status
      }));
    }).catch(function(h) {
      f && (f.removeAttribute("data-ashlar-upload-state"), at(f, { deleting: !1 })), q(l.dom, "ashlar-upload:error", {
        file: m,
        message: "",
        status: 0,
        error: h
      });
    });
  }, s.prototype.clear = function() {
    const r = this;
    if (!$(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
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
  }, j(t, e, s, "ashlar-upload", {
    attributes: o
  });
})();
function ja(t, e) {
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
function Va(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const o = n.length;
    for (let u = 0; u < o; u++)
      a += String.fromCharCode(n[u]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function Ga(t) {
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
function $a(t, e) {
  const n = String(e || "ashlar-ashlar");
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const o = a.length || 1, u = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    u[i] = t[i] ^ a[i % o];
  return u;
}
function Qa(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const o = $a(a, e);
  let u = "";
  for (let i = 0; i < o.length; i++)
    u += String.fromCharCode(o[i]);
  return typeof btoa < "u" ? btoa(u) : typeof Buffer < "u" ? Buffer.from(o).toString("base64") : "";
}
function Xa(t, e = "ashlar-ashlar") {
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
    const u = $a(o, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(u);
    if (typeof Buffer < "u")
      return Buffer.from(u).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function Ya(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, o = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: o };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function ds(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Ya(e);
  return n.codec === "base64" ? Va(t) : n.codec === "xor" ? Qa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => ja(a, n.shift));
}
function ln(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = Ya(e);
  return n.codec === "base64" ? Ga(t) : n.codec === "xor" ? Xa(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => ja(a, -n.shift));
}
(function() {
  const t = "data-ashlar-obfuscator", e = "ashlarObfuscator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(i) {
    const d = i[e];
    d && d.deobfuscate();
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
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((h) => !this.dom.contains(h.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const h = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(c) {
          return c.parentElement && c.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; h.nextNode(); )
        this._originalTextNodes.push({
          node: h.currentNode,
          raw: h.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), r = parseInt(s, 10), l = isNaN(r) ? 13 : r, g = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), m = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let _ = "rot";
    g === "xor" || g === "base64" ? _ = g : m && (_ = "xor");
    const f = m || "ashlar-ashlar", y = { codec: _, shift: l, key: f };
    if (this._originalTextNodes)
      for (let h = 0; h < this._originalTextNodes.length; h++) {
        const c = this._originalTextNodes[h];
        c.node && c.raw && c.raw.length > 0 && (c.node.nodeValue = ln(c.raw, y));
      }
    if (i && this._originalHref) {
      const h = ln(this._originalHref, y);
      this.dom.setAttribute("href", h);
    }
    q(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: _,
      shift: l,
      key: _ === "xor" ? f : null
    });
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const d = this._originalTextNodes[i];
          d.node && d.raw && (d.node.nodeValue = d.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const u = j(t, e, o, "ashlar-obfuscator", {
    attributes: a
  });
  u.obfuscate = ds, u.deobfuscate = ln, u.utf8ToBase64 = Va, u.base64ToUtf8 = Ga, u.xorObfuscate = Qa, u.xorDeobfuscate = Xa;
})();
(function() {
  const t = "a[href], area[href]", e = "ashlarExternalLinks";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-external-link": { type: "enum", values: ["processed"], description: "Marker indicating link was identified and processed as external" },
    "data-ashlar-external-links-hint": { type: "marker", description: "Marks the visually hidden hint span appended inside a processed link" },
    "data-ashlar-external-links-label": { type: "string", fallback: "(opens in new tab)", description: "Text of the screen reader hint, for pages that are not in English. Set on the html element for the whole page, or on any ancestor for one part of it; the nearest one wins. Read when a link is decorated and when the page language changes." }
  };
  function a(d) {
    return d.isContentEditable ? !1 : (d.protocol === "http:" || d.protocol === "https:") && d.hostname !== window.location.hostname;
  }
  function o(d) {
    return ((d.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function u(d) {
    return this.dom = d, this._added = null, this.sync(), this;
  }
  u.prototype.sync = function() {
    const d = a(this.dom);
    d && !this._added ? this._decorate() : !d && this._added && this._restore();
  }, u.prototype._decorate = function() {
    const d = this.dom;
    if (d.getAttribute("data-ashlar-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((l) => !d.relList.contains(l)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = o(d), this._added = { target: d.getAttribute("target"), rel: s, hint: r }, d.target = "_blank", d.relList.add(...s), d.appendChild(r), d.setAttribute("data-ashlar-external-link", "processed"), q(d, "ashlar-external-links:processed", {
      link: d,
      href: d.href
    });
  }, u.prototype._restore = function() {
    const d = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? d.removeAttribute("target") : d.setAttribute("target", s.target), d.relList.remove(...s.rel), d.relList.length || d.removeAttribute("rel"), d.removeAttribute("data-ashlar-external-link"));
  }, u.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = j(t, e, u, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(d) {
      d[e].sync();
    }
  });
  i.process = function(d) {
    const s = d || document.body;
    i(s);
    for (const r of s.querySelectorAll(t)) r[e].sync();
  }, Yt(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const d of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      d.textContent = o(d.parentElement);
  }), gt(function() {
    document.body.addEventListener("click", function(d) {
      const s = d.target.closest("a, area");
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
  function o(c) {
    n && (n.textContent = c, n.classList.add("ashlar-link-status--visible"));
  }
  function u() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(c, p) {
    if (p.target.closest("a, button, input, select, textarea")) return;
    const E = c.querySelector("a");
    if (!E) return;
    const T = E.getAttribute("href");
    if (!T || !Mt(T, "href")) return;
    if (p.ctrlKey || p.metaKey || p.button === 1) {
      window.open(T, "_blank", "noopener,noreferrer");
      return;
    }
    $(c, "ashlar-link:navigate", { target: c, href: T, link: E }).defaultPrevented || E.click();
  }
  function d(c) {
    const p = c.querySelector("a");
    if (!p) return;
    const E = p.getAttribute("href");
    E && o(E);
  }
  function s() {
    u();
  }
  function r(c) {
    c[e + "Row"] || !c.querySelector("a") || (c[e + "Row"] = !0, c._ashlarLinkClick = function(E) {
      i(c, E);
    }, c._ashlarLinkEnter = function() {
      d(c);
    }, c.addEventListener("click", c._ashlarLinkClick), c.addEventListener("mouseenter", c._ashlarLinkEnter), c.addEventListener("mouseleave", s));
  }
  function l(c) {
    c[e + "Row"] && (c._ashlarLinkClick && c.removeEventListener("click", c._ashlarLinkClick), c._ashlarLinkEnter && c.removeEventListener("mouseenter", c._ashlarLinkEnter), c.removeEventListener("mouseleave", s), delete c._ashlarLinkClick, delete c._ashlarLinkEnter, delete c[e + "Row"]);
  }
  function g(c) {
    if (!c[e + "Init"]) return;
    const p = c.tagName;
    if (p === "TABLE" || p === "TBODY") {
      const E = p === "TABLE" && c.querySelector("tbody") || c;
      for (const T of E.querySelectorAll("tr"))
        l(T);
    } else
      l(c);
    delete c[e + "Init"];
  }
  function m(c) {
    if (c[e + "Init"]) return;
    c[e + "Init"] = !0;
    const p = c.tagName;
    if (p === "TABLE" || p === "TBODY") {
      const E = p === "TABLE" && c.querySelector("tbody") || c;
      for (const T of E.querySelectorAll("tr"))
        r(T);
    } else
      r(c);
  }
  function _(c) {
    c.hasAttribute && c.hasAttribute(t) && m(c);
    const p = c.querySelectorAll ? c.querySelectorAll("[" + t + "]") : [];
    for (const E of p)
      m(E);
  }
  function f() {
    gt(function() {
      fe({
        query: "[" + t + "]",
        onInit: function(c) {
          _(c);
        },
        onSubtreeChange: function(c, p) {
          for (let E = 0; E < p.addedNodes.length; E++) {
            const T = p.addedNodes[E];
            if (T.nodeType === 1) {
              if (T.tagName === "TR")
                r(T);
              else if (T.querySelectorAll) {
                const L = T.querySelectorAll("tr");
                for (let A = 0; A < L.length; A++)
                  r(L[A]);
              }
            }
          }
        }
      }), Pt([t], function(c) {
        c.hasAttribute && c.hasAttribute(t) ? _(c) : g(c);
      });
    }, "ashlar-link");
  }
  function y(c) {
    _(c);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: y, destroy: g });
  function h() {
    a(), f(), y(document.body);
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
  function a(o) {
    if (o[e]) return o[e];
    if (!(!o || o.tagName !== "A" && o.tagName !== "BUTTON"))
      return o[e] = this, this.dom = o, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(o) {
    if (this.dom.tagName === "A" && (o.ctrlKey || o.metaKey || o.shiftKey || o.altKey || o.button !== 0))
      return;
    let u = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (u || (u = (this.dom.getAttribute("href") || "").trim()), !u || u === "#")
      return;
    !u.startsWith("#") && !u.startsWith(".") && !u.startsWith("[") && (u = "#" + u);
    let i = null;
    try {
      i = document.querySelector(u);
    } catch {
      const f = u.replace(/^#/, "");
      i = document.getElementById(f);
    }
    if (!i) return;
    o.preventDefault();
    const d = this.dom.getAttribute("data-ashlar-scroll-set");
    if (d) {
      const _ = d.indexOf(":");
      if (_ !== -1) {
        const f = d.slice(0, _).trim(), y = d.slice(_ + 1).trim();
        try {
          const h = document.querySelector(f);
          h && (h.value = y, h.dispatchEvent(new Event("input", { bubbles: !0 })), h.dispatchEvent(new Event("change", { bubbles: !0 })));
        } catch {
        }
      }
    }
    if ($(this.dom, "ashlar-scroll:before-scroll", {
      target: i,
      link: this.dom,
      href: u
    }).defaultPrevented) return;
    const r = this.dom.getAttribute("data-ashlar-scroll-behavior") || "smooth", l = this.dom.getAttribute("data-ashlar-scroll-block") || "start";
    if (i.scrollIntoView({ behavior: r, block: l }), Nt(this.dom, "data-ashlar-scroll-update-hash", !1))
      try {
        window.history && window.history.pushState && window.history.pushState(null, "", u);
      } catch {
      }
    const m = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (m !== "false" && m !== "0") {
      const _ = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), f = isNaN(_) ? 450 : _;
      window.setTimeout(function() {
        let y = null;
        if (m && m !== "true" && m !== "1")
          try {
            y = document.querySelector(m);
          } catch {
          }
        y || (y = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !y && i.getAttribute("tabindex") !== null && (y = i), y && typeof y.focus == "function" && y.focus({ preventScroll: !0 });
      }, f);
    }
    q(this.dom, "ashlar-scroll:scrolled", {
      target: i,
      link: this.dom,
      href: u
    });
  }, a.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("click", this._handleClick), delete this.dom[e]);
  }, j(t, e, a, "ashlar-scroll", {
    attributes: n
  });
})();
function us(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function hs(t) {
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
    "data-ashlar-scrollspy": { effect: d, type: "string", description: "Control state: id of the active section. Written by the component as sections scroll past; write an id to activate its link, empty for none." }
  }, o = "0px 0px -60% 0px";
  function u(s) {
    if (s[e]) return s[e];
    s[e] = this, this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const r = s.querySelectorAll('a[href^="#"]');
    for (let g = 0; g < r.length; g++) {
      const m = hs(r[g].getAttribute("href")), _ = m ? document.getElementById(m) : null;
      _ && (this._links.has(m) || (this._links.set(m, []), this._sections.push(_), this._geometry.set(m, { inZone: !1, fullyVisible: !1 })), this._links.get(m).push(r[g]));
    }
    if (this._sections.sort(zr), i(this, this._committed, !0), !this._sections.length) return this;
    const l = this;
    this._zone = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        l._geometry.get(g[m].target.id).inZone = g[m].isIntersecting;
      l._update();
    }, { rootMargin: o, threshold: 0 }), this._end = new IntersectionObserver(function(g) {
      for (let m = 0; m < g.length; m++)
        l._geometry.get(g[m].target.id).fullyVisible = g[m].intersectionRatio >= 0.98;
      l._update();
    }, { threshold: [0.98, 1] });
    for (let g = 0; g < this._sections.length; g++) this._zone.observe(this._sections[g]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  u.prototype._update = function() {
    const s = this, r = us(this._sections.map(function(l) {
      const g = s._geometry.get(l.id);
      return { id: l.id, inZone: g.inZone, fullyVisible: g.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, u.prototype.destroy = function() {
    this.dom[e] === this && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(s, r, l) {
    const g = r ? s._links.get(r) : null;
    if (g)
      for (let m = 0; m < g.length; m++)
        l ? g[m].setAttribute("aria-current", n) : g[m].removeAttribute("aria-current");
  }
  function d(s) {
    const r = s[e];
    if (!r) return;
    const l = r._committed, g = s.getAttribute(t) || "";
    if (g === l) return;
    if ($(s, "ashlar-scrollspy:before-change", { from: l, to: g }).defaultPrevented) {
      s.setAttribute(t, l);
      return;
    }
    i(r, l, !1), i(r, g, !0), r._committed = g;
    const _ = g ? r._links.get(g) : null;
    q(s, "ashlar-scrollspy:change", { from: l, to: g, link: _ ? _[0] : null });
  }
  j(t, e, u, "ashlar-scrollspy", {
    attributes: a
  });
})();
function fs(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function ps(t, e, n, a) {
  const u = t != null && String(t).trim() !== "" ? String(t).trim() : $n(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(u)) return null;
  const i = u.indexOf(".");
  return {
    value: parseFloat(u),
    decimals: i === -1 ? 0 : u.length - i - 1
  };
}
function ms(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * fs(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: f, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = J(n), o = /* @__PURE__ */ new Set();
  let u = null;
  function i(y) {
    for (let h = 0; h < y.length; h++) {
      const c = y[h];
      if (!c.isIntersecting) continue;
      const p = c.target[e];
      s(p, c.target), p && p._run();
    }
  }
  function d(y) {
    u || (u = new IntersectionObserver(i, { threshold: 0.4 })), o.add(y), u.observe(y.dom);
  }
  function s(y, h) {
    y && o.delete(y), u && u.unobserve(h), u && o.size === 0 && (u.disconnect(), u = null);
  }
  function r(y) {
    return y.getAttribute(t) === "done" ? "done" : "idle";
  }
  const l = /* @__PURE__ */ new Set();
  let g = !1;
  function m() {
    Yt(), !g && (g = !0, document.addEventListener("ashlar-core:locale-change", function() {
      l.forEach(function(y) {
        y._onLocaleChange();
      });
    }));
  }
  function _(y) {
    return this.dom = y, Y(this, y, a), this.isRunning = !1, this._frame = 0, this._authored = y.textContent, this._parsed = this._target(), this._committed = r(y), l.add(this), m(), this._committed === "idle" && this._arm(), this;
  }
  _.prototype._target = function() {
    const y = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), h = de(Z(this.dom));
    return ps(y, this._authored, h.groupSep, h.decimalSep);
  }, _.prototype._onLocaleChange = function() {
    const y = this._target() || this._parsed;
    if (!y) return;
    this._parsed = y;
    const h = nt(y.value, Z(this.dom), { maxDecimals: y.decimals });
    this._authored = h, this.isRunning || (this.dom.textContent = h);
  }, _.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const y = this._target();
      y && (this._parsed = y);
    }
    d(this);
  }, _.prototype._run = function() {
    const y = this.dom, h = this._target() || this._parsed;
    if (!h) {
      y.setAttribute(t, "done");
      return;
    }
    if (this._parsed = h, $(y, "ashlar-count:before-start", { value: h.value }).defaultPrevented || Xt() || !(this.duration > 0)) {
      y.setAttribute(t, "done");
      return;
    }
    const p = this, E = this.duration, T = performance.now();
    this.isRunning = !0, q(y, "ashlar-count:start", { value: h.value });
    function L(A) {
      if (!document.body.contains(y)) {
        p.isRunning = !1, p._frame = 0;
        return;
      }
      const v = (A - T) / E;
      if (v >= 1) {
        p._frame = 0, y.setAttribute(t, "done");
        return;
      }
      y.textContent = nt(ms(h.value, v, h.decimals), Z(y), { maxDecimals: h.decimals }), p._frame = requestAnimationFrame(L);
    }
    this._frame = requestAnimationFrame(L);
  }, _.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, _.prototype.destroy = function() {
    this.dom[e] && (l.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function f(y) {
    const h = y[e];
    if (!h) return;
    const c = r(y);
    if (c === h._committed) return;
    if (h._committed = c, c === "idle") {
      h._arm();
      return;
    }
    s(h, y), h._stop(), y.textContent = h._authored;
    const p = h._target();
    q(y, "ashlar-count:done", { value: p ? p.value : null });
  }
  j(t, e, _, "ashlar-count", {
    attributes: n
  });
})();
function gs(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function _s(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: f, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, o = "cubic-bezier(0.2, 0.7, 0.2, 1)", u = 90, i = 450, d = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let r = null;
  function l(y) {
    let h = 0;
    for (let c = 0; c < y.length; c++) {
      const p = y[c], E = p.target[e];
      if (E) {
        if (E._committed === "auto") {
          const T = p.boundingClientRect, L = gs(T.top, T.bottom, window.innerHeight);
          L === "shown" && m(E), E._quiet = L === "shown", p.target.setAttribute(t, L);
          continue;
        }
        p.isIntersecting && (E._delay = _s(h++, u, i), p.target.setAttribute(t, "shown"));
      }
    }
  }
  function g(y) {
    r || (r = new IntersectionObserver(l, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(y), r.observe(y.dom);
  }
  function m(y) {
    s.delete(y) && (r && r.unobserve(y.dom), r && s.size === 0 && (r.disconnect(), r = null));
  }
  function _(y) {
    this.dom = y, this._animation = null, this._delay = 0, this._quiet = !1;
    const h = y.getAttribute(t);
    return this._committed = h === "idle" || h === "shown" ? h : "auto", Xt() && this._committed !== "shown" ? (this._committed = "shown", y.setAttribute(t, "shown"), this) : (this._committed !== "shown" && g(this), this);
  }
  _.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || Xt()) return;
    const y = this;
    this._animation = this.dom.animate(d, {
      duration: a,
      delay: this._delay,
      easing: o,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      y._animation = null;
    };
  }, _.prototype.destroy = function() {
    this.dom[e] && (m(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function f(y) {
    const h = y[e];
    if (!h) return;
    const c = y.getAttribute(t) === "idle" ? "idle" : "shown";
    if (c === h._committed) return;
    if (c === "idle") {
      h._animation && h._animation.cancel(), h._animation = null, h._committed = "idle", g(h);
      return;
    }
    if (h._quiet) {
      h._quiet = !1, h._committed = "shown";
      return;
    }
    if ($(y, "ashlar-reveal:before-show", { target: y }).defaultPrevented) {
      y.setAttribute(t, "idle");
      return;
    }
    m(h), h._committed = "shown", h._play(), h._delay = 0, q(y, "ashlar-reveal:show", { target: y });
  }
  j(t, e, _, "ashlar-reveal", {
    attributes: n
  });
})();
function ys(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const u = t.chars - 1;
    return u <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: u, phase: "erase" }, wait: n.erase };
  }
  const o = t.chars + 1;
  return o >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: o, phase: "type" }, wait: n.type };
}
function bs(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: d, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = J(n), o = 350, u = 300;
  function i(s) {
    this.dom = s, Y(this, s, a), this._items = [];
    for (let l = 0; l < s.children.length; l++)
      s.children[l].tagName === "LI" && this._items.push(s.children[l]);
    if (this._texts = this._items.map(function(l) {
      return l.textContent;
    }), this._lengths = this._texts.map(function(l) {
      return Array.from(l).length;
    }), this._timer = 0, this._held = !1, this._inert = this._items.length < 2 || Xt(), this._inert) return this;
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
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: o };
  }, i.prototype._render = function() {
    const s = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const l = this._items[r];
      r === s.index ? (l.removeAttribute("hidden"), l.textContent = bs(this._texts[r], s.chars)) : (l.setAttribute("hidden", ""), l.textContent = this._texts[r]);
    }
  }, i.prototype._schedule = function(s) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, s);
  }, i.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(u);
      return;
    }
    const s = ys(this._state, this._lengths, this._timing());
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
  function d(s) {
    const r = s[e];
    if (!r || r._inert) return;
    const l = r._committed, g = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (g === l) return;
    const m = g === "paused";
    if ((m ? $(s, "ashlar-typewriter:before-pause", { index: r._state.index }) : $(s, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      s.setAttribute(t, l);
      return;
    }
    r._committed = g, r._complete(), m ? q(s, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), q(s, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  j(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function ws(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: u, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function o(i) {
    this.dom = i, this._originals = [];
    for (let s = 0; s < i.children.length; s++)
      i.children[s].tagName === "LI" && this._originals.push(i.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || Xt(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const d = this;
    return this._resize = new ResizeObserver(function() {
      d._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  o.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, d = this.dom.scrollWidth / i, s = ws(d, this.dom.parentElement.clientWidth);
    for (let r = i; r < s; r++)
      for (let l = 0; l < this._originals.length; l++) {
        const g = this._originals[l].cloneNode(!0);
        g.setAttribute(n, ""), g.setAttribute("aria-hidden", "true"), g.setAttribute("inert", "");
        const m = g.querySelectorAll("[id]");
        for (let _ = 0; _ < m.length; _++) m[_].removeAttribute("id");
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
  function u(i) {
    const d = i[e];
    if (!d || d._inert) return;
    const s = d._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === s) return;
    const l = r === "paused";
    if ((l ? $(i, "ashlar-marquee:before-pause", { target: i }) : $(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, s);
      return;
    }
    d._committed = r, l ? q(i, "ashlar-marquee:pause", { target: i }) : q(i, "ashlar-marquee:resume", { target: i });
  }
  j(t, e, o, "ashlar-marquee", {
    attributes: a
  });
})();
const ae = ["Ctrl", "Alt", "Shift", "Meta"], vs = {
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
function Ja(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = vs[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function Za(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let o = "";
  for (let i = 0; i < n.length; i++) {
    const d = Ja(n[i]);
    if (!d) return "";
    if (ae.indexOf(d) !== -1) {
      a.add(d);
      continue;
    }
    if (o) return "";
    o = d;
  }
  if (!o) return "";
  const u = [];
  for (let i = 0; i < ae.length; i++)
    a.has(ae[i]) && u.push(ae[i]);
  return u.push(o), u.join("+");
}
function As(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let o = 0; o < n.length; o++) {
    const u = Za(n[o]);
    u && a.indexOf(u) === -1 && a.push(u);
  }
  return a;
}
function Es(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : Za(a ? a + "+" + n : n);
}
function Ss(t) {
  if (!t) return "";
  const e = Ja(t.key);
  if (!e || ae.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function Ts(t) {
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
function ks(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const o = String(e.tagName || "").toLowerCase();
  return o === "button" ? a === "Enter" || a === "Space" : o === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", o = "data-ashlar-key-modifier", u = "data-ashlar-key-for", i = "ashlarKeyFor";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(p) {
    const E = p[e];
    if (E) {
      if (!p.hasAttribute(t)) {
        E.destroy();
        return;
      }
      E.sync();
    }
  }
  function s(p) {
    const E = p[i];
    E && !p.hasAttribute(u) && E.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: d, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: d, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: d, description: "Permits shortcut execution even when focused inside an editable input" }
  }, l = {
    "data-ashlar-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, g = /* @__PURE__ */ new Set();
  let m = null;
  function _() {
    m || (m = function(p) {
      if (p.defaultPrevented || p.isComposing || p.repeat) return;
      const E = Ss(p);
      if (!E) return;
      const T = ui(p.target), L = document.querySelectorAll("[" + t + "], [" + u + "]");
      let A = null, v = !1, w = !1;
      for (let C = 0; C < L.length; C++) {
        const R = L[C], k = R[e] || R[i];
        if (!k || !k.matches(E) || T && !k.allowsInput()) continue;
        const I = k.resolveTarget(), x = Ts(I);
        if (!(!x || !hi(I, x))) {
          if (ks(p, I, x, E)) {
            w = !0;
            continue;
          }
          A ? v = !0 : A = { host: R, target: I, action: x };
        }
      }
      if (w || !A) return;
      v && K('[ashlar-key] Duplicate active shortcut "' + E + '"; first DOM match wins.');
      const b = {
        source: A.host,
        target: A.target,
        action: A.action,
        key: E,
        event: p
      };
      $(A.host, "ashlar-key:before-trigger", b).defaultPrevented || (p.preventDefault(), A.target[A.action](), q(A.host, "ashlar-key:trigger", b));
    }, document.addEventListener("keydown", m));
  }
  function f() {
    g.size > 0 || !m || (document.removeEventListener("keydown", m), m = null);
  }
  function y(p) {
    return this.dom = p, this.shortcuts = [], g.add(this), this.sync(), _(), this;
  }
  y.prototype.sync = function() {
    this.shortcuts = As(this.dom.getAttribute(t));
  }, y.prototype.matches = function(p) {
    return this.shortcuts.indexOf(p) !== -1;
  }, y.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, y.prototype.resolveTarget = function() {
    const p = this.dom.getAttribute(n);
    return p ? c(p, n) : this.dom;
  }, y.prototype.destroy = function() {
    this.dom[e] && (g.delete(this), delete this.dom[e], f());
  };
  function h(p) {
    return this.dom = p, g.add(this), _(), this;
  }
  h.prototype._modifierContext = function() {
    return this.dom.closest("[" + o + "], [data-ashlar-key-map]");
  }, h.prototype.shortcut = function() {
    const p = this._modifierContext(), E = p && (p.getAttribute(o) || p.getAttribute("data-ashlar-key-map")) || "";
    return Es(E, this.dom.textContent);
  }, h.prototype.matches = function(p) {
    return this.shortcut() === p;
  }, h.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const p = this._modifierContext();
    return !!(p && p.hasAttribute(a));
  }, h.prototype.resolveTarget = function() {
    return c(this.dom.getAttribute(u), u);
  }, h.prototype.destroy = function() {
    this.dom[i] && (g.delete(this), delete this.dom[i], f());
  };
  function c(p, E) {
    if (!p) return null;
    try {
      const T = document.querySelector(p) || document.getElementById(p);
      return T || K("[ashlar-key] Target not found for " + E + ' selector or ID "' + p + '".'), T;
    } catch {
      const L = document.getElementById(p);
      return L || (K("[ashlar-key] Invalid " + E + ' selector "' + p + '".'), null);
    }
  }
  j(t, e, y, "ashlar-key", {
    attributes: r
  }), j(u, i, h, "ashlar-key-for", {
    attributes: l
  });
})();
function Cs(t, e, n = 100) {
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
    const d = i[e];
    d && u.call(d);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function o(i) {
    return this.dom = i, this._parentObserver = null, u.call(this), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function u() {
    const i = this.dom.getAttribute("data-ashlar-progress"), d = this.dom.parentElement, s = d ? d.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), l = Cs(r, s, 100), g = ya(i, l);
    this.dom.style.width = g.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(g.min)), this.dom.setAttribute("aria-valuemax", String(g.max)), this.dom.setAttribute("aria-valuenow", String(g.clampedValue)), q(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: g.value,
      max: g.max,
      percentage: g.percentage
    });
  }
  j(
    t,
    e,
    o,
    "ashlar-progress",
    {
      attributes: a
    }
  ), Pt(["data-ashlar-progress-max"], function(i) {
    const d = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let s = 0; s < d.length; s++) {
      const r = d[s][e];
      r && u.call(r);
    }
  });
})();
function ti(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function Ls(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let o = 0; o < a.length; o++) {
    const u = e[a[o]];
    let i = "";
    if (u.col !== null && u.col !== void 0 ? i = t[u.col] || "" : u.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(u.attr) || ""), !Xe(i, u.values))
      return !1;
  }
  return !0;
}
function Sr(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const o = e.getAttribute("data-ashlar-filter-col");
    if (o !== null && !isNaN(parseInt(o, 10)))
      return parseInt(o, 10);
    if (typeof e.closest == "function") {
      const u = e.closest("th");
      if (u && typeof u.cellIndex == "number")
        return u.cellIndex;
      const i = e.closest("[data-ashlar-popover], [id]");
      if (i && i.id) {
        const d = t && t.ownerDocument ? t.ownerDocument : e.ownerDocument || (typeof document < "u" ? document : null);
        if (d && typeof d.querySelector == "function") {
          const s = d.querySelector('[data-ashlar-popover-for="' + i.id + '"]');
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
    const o = t.querySelectorAll("thead th, tr:first-child th"), u = String(n).trim().toLowerCase();
    for (let i = 0; i < o.length; i++) {
      const d = o[i], s = d.getAttribute("data-ashlar-table-filter-col") || d.getAttribute("data-ashlar-filter-col") || d.getAttribute("data-ashlar-filter-key") || d.getAttribute("data-ashlar-table-col") || d.getAttribute("data-ashlar-col") || d.getAttribute("data-ashlar-field");
      if (s && s.trim().toLowerCase() === u)
        return typeof d.cellIndex == "number" ? d.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, d = i && i.id || e.id || null;
      if (d)
        for (let s = 0; s < o.length; s++) {
          const r = o[s];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + d + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : s;
        }
    }
    for (let i = 0; i < o.length; i++) {
      const d = o[i], r = Array.from(d.childNodes || []).filter((g) => g.nodeType === 3), l = (r.length > 0 ? r.map((g) => g.textContent.trim()).join(" ") : d.textContent || "").trim().toLowerCase();
      if (l && l === u)
        return typeof d.cellIndex == "number" ? d.cellIndex : i;
    }
  }
  return null;
}
function xs(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    !e && o.key && (e = o.key), o.checked && !o.isReset && o.value && n.push(o.value);
  }
  return { key: e, values: n };
}
function Rs(t) {
  return !Array.isArray(t) || t.length === 0 ? null : t.map(encodeURIComponent).join(",");
}
function Tr(t) {
  return t ? t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  }).filter(Boolean) : [];
}
const ei = "..";
function qn(t) {
  return t == null ? "" : String(t).trim();
}
function Is(t, e) {
  const n = qn(t), a = qn(e);
  return !n && !a ? null : n + ei + a;
}
function te(t) {
  const e = { min: "", max: "" };
  if (!t || typeof t != "string") return e;
  const n = t.split(ei);
  return n.length !== 2 ? e : { min: n[0].trim(), max: n[1].trim() };
}
function kr(t, e) {
  const n = qn(t);
  if (!n) return null;
  if (e === "date") {
    const o = et(n);
    return o ? new Date(o.getFullYear(), o.getMonth(), o.getDate()).getTime() : null;
  }
  const a = Number(n);
  return Number.isFinite(a) ? a : null;
}
function qs(t, e, n, a, o) {
  let u = kr(t, n), i = kr(e, n);
  if (u !== null && i !== null && u > i) {
    const r = u;
    u = i, i = r;
  }
  if (n === "date") {
    const r = a === "ms" ? 1 : 1e3;
    let l = "";
    if (i !== null) {
      const g = new Date(i), m = new Date(g.getFullYear(), g.getMonth(), g.getDate() + 1).getTime();
      l = String(Math.floor(m / r) - 1);
    }
    return { min: u === null ? "" : String(Math.floor(u / r)), max: l };
  }
  const d = Number.isFinite(o) && o > 0 ? o : 1, s = (r) => r === null ? "" : String(Number((r * d).toPrecision(15)));
  return { min: s(u), max: s(i) };
}
function Ds(t, e, n, a) {
  const o = t || { key: e, values: ["", ""], state: null }, u = o.key !== e || ti(o.values, n), i = o.values[0] !== "" || o.values[1] !== "";
  return {
    changed: u || o.state !== a,
    boundsChanged: u,
    reset: u && i && n[0] === "" && n[1] === ""
  };
}
(function() {
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", o = "data-ashlar-filter-hide", u = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", d = "data-ashlar-hash", s = "data-ashlar-query", r = "data-ashlar-filter-values", l = "data-ashlar-filter-target", g = "data-ashlar-filter-range", m = "data-ashlar-filter-unit", _ = "data-ashlar-filter-scale", f = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function y(k, I) {
    return k.hasAttribute(I) ? k.getAttribute(I) === "date" ? "date" : "number" : null;
  }
  const h = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: Q, fallback: null, effect: R, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: R, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: R, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: R, description: "Encoded active filter values, present only while the root is active (checkbox root: comma-joined; range root: min..max in typed units)" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" },
    "data-ashlar-filter-range": { prop: "rangeType", type: "enum", values: ["number", "date"], fallback: "number", read: y, effect: R, description: "Marks a range root whose two inputs are named field[min] and field[max]; value sets how typed bounds are read" },
    "data-ashlar-filter-unit": { prop: "rangeUnit", type: "enum", values: ["s", "ms"], fallback: "s", effect: R, description: "Timestamp unit of the record field for a date range" },
    "data-ashlar-filter-scale": { prop: "rangeScale", type: "float", fallback: 1, effect: R, description: "Multiplier from typed value to record value for a number range (1048576 for MB to bytes)" }
  }, c = J(h);
  function p(k) {
    if (!k.hasAttribute(s)) return null;
    const I = k.getAttribute(s);
    if (I && I.trim() !== "") return I.trim();
    const x = k.getAttribute(i);
    if (x && isNaN(parseInt(x, 10))) return x.trim();
    const O = k.querySelector("[" + n + "]");
    if (O) {
      const N = O.getAttribute(n);
      if (N && N.trim() !== "") return N.trim();
    }
    const M = v(k).field;
    return M || qt(k, "filter");
  }
  function E(k) {
    return k.hasAttribute(u) || !k.getAttribute(a);
  }
  function T(k) {
    const I = k.dom.querySelectorAll("[" + n + "]"), x = [];
    for (let M = 0; M < I.length; M++) {
      const N = I[M];
      x.push({
        key: N.getAttribute(n),
        value: N.getAttribute(a) || "",
        checked: N.checked,
        isReset: E(N)
      });
    }
    const O = xs(x);
    return { key: O.key, values: O.values, targetId: k.targetId };
  }
  function L(k, I, x) {
    const O = k.querySelectorAll("[" + n + "]"), M = Array.isArray(x) && x.length > 0;
    for (let N = 0; N < O.length; N++) {
      const B = O[N];
      E(B) ? B.checked = !M : M && B.getAttribute(n) === I && x.indexOf(B.getAttribute(a)) !== -1 ? B.checked = !0 : B.checked = !1;
    }
  }
  function A(k) {
    const I = { field: null, min: null, max: null }, x = k.querySelectorAll("[name]");
    for (let O = 0; O < x.length; O++) {
      const M = Qe(x[O].getAttribute("name"));
      M && (I.field === null && (I.field = M.field), M.field === I.field && (I[M.bound] = x[O]));
    }
    return I;
  }
  function v(k) {
    const I = A(k), x = (O) => O ? String(O.value || "").trim() : "";
    return { field: I.field, min: x(I.min), max: x(I.max) };
  }
  function w(k, I) {
    const x = A(k.dom);
    k._writingRange = !0;
    try {
      x.min && x.min.value !== I.min && (x.min.value = I.min), x.max && x.max.value !== I.max && (x.max.value = I.max);
    } finally {
      k._writingRange = !1;
    }
  }
  function b(k) {
    this.dom = k, Y(this, k, c);
    const I = k.getAttribute(i);
    this.colIndex = I !== null ? parseInt(I, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = At(k, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = p(k), this.queryEnabled = !!this.queryParam;
    const x = this, O = Ct(function() {
      x._destroyed || x._render();
    });
    this._queueRender = O;
    const M = Ct(function() {
      !x._destroyed && !x._delegated && x._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = M;
    function N() {
      if (!x.targetId) return;
      const U = document.getElementById(x.targetId);
      U && !U.hasAttribute(l) && U.setAttribute(l, x.targetId);
    }
    if (this._ensureTargetMarked = N, N(), lt(function() {
      x._destroyed || N();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (x._destroyed || !x.hashEnabled) return;
      if (x.dom.hasAttribute(g)) {
        w(x, te(rt(x.nsKey))), x._render();
        return;
      }
      const U = rt(x.nsKey), H = bn(U);
      H && H.key && H.values.length > 0 ? L(x.dom, H.key, H.values) : L(x.dom, null, []), x._render();
    }, this._onPopState = function() {
      if (x._destroyed || !x.queryEnabled) return;
      if (x.dom.hasAttribute(g)) {
        w(x, te(bt(x.queryParam))), x._render();
        return;
      }
      const U = bt(x.queryParam), H = An(U), W = x.dom.querySelector("[" + n + "]"), G = W ? W.getAttribute(n) : x.queryParam;
      L(x.dom, G, H), x._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), k.hasAttribute(g)) {
      let U = te(this.hashEnabled ? rt(this.nsKey) : this.queryEnabled ? bt(this.queryParam) : null);
      !U.min && !U.max && (U = te(k.getAttribute(r))), (U.min || U.max) && w(this, U);
      const H = v(k);
      return (H.min || H.max || k.hasAttribute(r)) && lt(function() {
        x._destroyed || x._render();
      }), this;
    }
    let B = !1;
    if (this.hashEnabled) {
      const U = rt(this.nsKey), H = bn(U);
      H && H.key && H.values.length > 0 && (L(k, H.key, H.values), lt(function() {
        x._destroyed || x._render();
      }), B = !0);
    } else if (this.queryEnabled) {
      const U = bt(this.queryParam), H = An(U);
      if (H.length > 0) {
        const W = k.querySelector("[" + n + "]"), G = W ? W.getAttribute(n) : x.queryParam;
        L(k, G, H), lt(function() {
          x._destroyed || x._render();
        }), B = !0;
      }
    }
    if (!B) {
      const U = Tr(k.getAttribute(r));
      if (U.length > 0) {
        const H = k.querySelector("[" + n + "]"), W = H ? H.getAttribute(n) : null;
        W && (L(k, W, U), lt(function() {
          x._destroyed || x._render();
        }), B = !0);
      }
    }
    if (!B) {
      const U = k.querySelectorAll("[" + n + "]");
      for (let H = 0; H < U.length; H++)
        if (U[H].checked && !E(U[H])) {
          lt(function() {
            x._destroyed || x._render();
          }), B = !0;
          break;
        }
    }
    if (!B && k.hasAttribute(r)) {
      const U = T(this);
      this._lastSnapshot = { key: U.key, values: U.values.slice() }, k.removeAttribute(r);
    }
    return this;
  }
  b.prototype._attachHandlers = function() {
    const k = this;
    this._onDomChange = function(I) {
      if (k.dom.hasAttribute(g)) {
        k._writingRange || k._queueRender();
        return;
      }
      const x = I.target;
      if (!x || !x.hasAttribute || !x.hasAttribute(n)) return;
      const O = Array.from(k.dom.querySelectorAll("[" + n + "]"));
      if (E(x)) {
        for (let M = 0; M < O.length; M++)
          E(O[M]) || (O[M].checked = !1);
        x.checked = !0, k._queueRender();
        return;
      }
      if (x.checked) {
        for (let N = 0; N < O.length; N++)
          E(O[N]) && (O[N].checked = !1);
        let M = !1;
        for (let N = 0; N < O.length; N++)
          if (E(O[N])) {
            M = !0;
            break;
          }
        if (M) {
          let N = !0;
          for (let B = 0; B < O.length; B++)
            if (!E(O[B]) && !O[B].checked) {
              N = !1;
              break;
            }
          if (N)
            for (let B = 0; B < O.length; B++)
              E(O[B]) ? O[B].checked = !0 : O[B].checked = !1;
        }
      } else {
        let M = !1;
        for (let N = 0; N < O.length; N++)
          if (!E(O[N]) && O[N].checked) {
            M = !0;
            break;
          }
        if (!M)
          for (let N = 0; N < O.length; N++)
            E(O[N]) && (O[N].checked = !0);
      }
      k._queueRender();
    }, this._onDomInput = function() {
      k.dom.hasAttribute(g) && !k._writingRange && k._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange), this.dom.addEventListener("input", this._onDomInput);
  }, b.prototype._render = function() {
    if (this.dom.hasAttribute(g)) {
      this._renderRange();
      return;
    }
    const k = this, I = T(this), x = Rs(I.values);
    x ? this.dom.getAttribute(r) !== x && this.dom.setAttribute(r, x) : this.dom.hasAttribute(r) && this.dom.removeAttribute(r);
    const O = this._lastSnapshot;
    if (!(!O || O.key !== I.key || ti(O.values, I.values))) return;
    I.key === null || I.values.length;
    const N = document.getElementById(k.targetId), B = {
      key: I.key,
      values: I.values.slice(),
      targetId: k.targetId
    };
    q(k.dom, "ashlar-filter:change", B);
    let U = !1;
    N && N !== k.dom && $(N, "ashlar-filter:change", B).defaultPrevented && (U = !0);
    const H = O && O.values.length > 0, W = I.values.length === 0;
    if (H && W) {
      const G = { targetId: k.targetId };
      q(k.dom, "ashlar-filter:reset", G), N && N !== k.dom && q(N, "ashlar-filter:reset", G);
    }
    if (this._lastSnapshot = { key: I.key, values: I.values.slice() }, this.hashEnabled) {
      const G = pa(I.key, I.values);
      ut(this.nsKey, G);
    } else if (this.queryEnabled) {
      const G = ga(I.values), st = this.queryParam || I.key;
      st && ce(st, G);
    }
    this._delegated = U, !U && k._applyDomFilter(N);
  }, b.prototype._renderRange = function() {
    const k = v(this.dom), I = qs(k.min, k.max, this.rangeType, this.rangeUnit, this.rangeScale), x = Is(I.min === "" ? "" : k.min, I.max === "" ? "" : k.max);
    if (x === null ? this.dom.hasAttribute(r) && this.dom.removeAttribute(r) : this.dom.getAttribute(r) !== x && this.dom.setAttribute(r, x), !k.field) return;
    const O = [I.min, I.max], M = Ds(this._lastSnapshot, k.field, O, x);
    if (M.changed) {
      if (this._lastSnapshot = { key: k.field, values: O, state: x }, M.boundsChanged) {
        const N = document.getElementById(this.targetId), B = N && N !== this.dom;
        let U = !1;
        const H = [["min", I.min], ["max", I.max]];
        for (let W = 0; W < H.length; W++) {
          const G = { key: k.field + "[" + H[W][0] + "]", values: H[W][1] === "" ? [] : [H[W][1]], targetId: this.targetId };
          q(this.dom, "ashlar-filter:change", G), B && $(N, "ashlar-filter:change", G).defaultPrevented && (U = !0);
        }
        if (M.reset) {
          const W = { targetId: this.targetId };
          q(this.dom, "ashlar-filter:reset", W), B && q(N, "ashlar-filter:reset", W);
        }
        B && !U && !this._rangeWarned && (this._rangeWarned = !0, K('[ashlar-filter] Range filter "' + k.field + '" needs a data-store source bound to an ashlar-data-coordinator; "' + this.targetId + '" did not claim it.', this.dom));
      }
      this.hashEnabled ? ut(this.nsKey, x) : this.queryEnabled && ce(this.queryParam, x);
    }
  }, b.prototype._applyDomFilter = function(k) {
    const I = k || document.getElementById(this.targetId);
    if (!I) return;
    const x = T(this), O = x.key === null || x.values.length === 0, M = I.tagName === "TABLE" ? I : I.querySelector ? I.querySelector("table") : null;
    if (M)
      this._filterTableRows(x, M);
    else {
      const N = I.children;
      for (let B = 0; B < N.length; B++) {
        const U = N[B], H = O ? null : U.getAttribute("data-" + x.key), W = !O && H !== null && !Xe(H, x.values), G = U.hasAttribute(o);
        W && !G ? U.setAttribute(o, "true") : !W && G && U.removeAttribute(o);
      }
    }
  };
  function S(k) {
    if (!k) return "";
    const I = k.querySelector ? k.querySelector("[data-ashlar-value]") : null;
    return vt(I || k);
  }
  function C(k) {
    return !!(!k || typeof k != "object" || k.tagName === "TEMPLATE" || typeof k.hasAttribute == "function" && (k.hasAttribute("data-ashlar-sort-exclude") || k.hasAttribute("data-ashlar-table-empty") || k.hasAttribute("hidden")) || k.classList && k.classList.contains("hidden") || k.style && k.style.display === "none");
  }
  b.prototype._filterTableRows = function(k, I) {
    if (!I) {
      const U = document.getElementById(this.targetId);
      if (!U || (I = U.tagName === "TABLE" ? U : U.querySelector ? U.querySelector("table") : null, !I)) return;
    }
    const x = Sr(I, this.dom, k.key, this.colIndex), O = k.key || this.dom.getAttribute("data-ashlar-filter-key") || (x !== null ? "col" + x : "attr-filter"), M = k.values;
    f.has(I) || f.set(I, {});
    const N = f.get(I);
    O && M.length > 0 ? N[O] = {
      col: x,
      values: M.slice(),
      attr: "data-" + O
    } : O && delete N[O];
    const B = I.tBodies;
    for (let U = 0; U < B.length; U++) {
      const H = B[U].rows;
      for (let W = 0; W < H.length; W++) {
        const G = H[W];
        if (C(G)) continue;
        const st = {};
        for (let Bt = 0; Bt < G.cells.length; Bt++)
          st[Bt] = S(G.cells[Bt]);
        const pe = !Ls(st, N, G), Ft = G.hasAttribute(o);
        pe && !Ft ? G.setAttribute(o, "true") : !pe && Ft && G.removeAttribute(o);
      }
    }
  }, b.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const k = document.getElementById(this.targetId);
    if (k) {
      const I = k.tagName === "TABLE" ? k : k.querySelector ? k.querySelector("table") : null;
      if (I && !this.dom.hasAttribute(g) && f.has(I)) {
        const x = f.get(I), O = Sr(I, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), M = this.dom.getAttribute("data-ashlar-filter-key") || (O !== null ? "col" + O : this.colIndex !== null ? "col" + this.colIndex : null);
        M && x[M] && (delete x[M], this._filterTableRows({ key: null, values: [] }, I)), Object.keys(x).length === 0 && f.delete(I);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && k.removeAttribute(l);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this._onDomInput && (this.dom.removeEventListener("input", this._onDomInput), delete this._onDomInput), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function R(k, I) {
    const x = k[e];
    if (!(!x || x._destroyed))
      if (I === d)
        x.hashEnabled && x._onHashChange && window.removeEventListener("hashchange", x._onHashChange), x.nsKey = At(k, "filter"), x.hashEnabled = !!x.nsKey, x.hashEnabled && window.addEventListener("hashchange", x._onHashChange);
      else if (I === s)
        x.queryEnabled && x._onPopState && window.removeEventListener("popstate", x._onPopState), x.queryParam = p(k), x.queryEnabled = !!x.queryParam, x.queryEnabled && window.addEventListener("popstate", x._onPopState);
      else if (I === r) {
        if (k.hasAttribute(g)) {
          w(x, te(k.getAttribute(r))), x._render();
          return;
        }
        const O = Tr(k.getAttribute(r)), M = k.querySelector("[" + n + "]"), N = M ? M.getAttribute(n) : null;
        N ? (L(k, N, O), x._render()) : k.hasAttribute(r) && k.removeAttribute(r);
      } else I === g || I === m || I === _ ? x._render() : I === t && (x.targetId = k.getAttribute(t) || null, x._ensureTargetMarked(), x._render());
  }
  j(t, e, b, "ashlar-filter", {
    attributes: h,
    subtreeQuery: "[" + t + "], [" + l + "]",
    onSubtreeChange: function(k, I) {
      if (I.addedNodes.length === 0 && I.removedNodes.length === 0) return;
      let x = null, O = null;
      if (k.hasAttribute(l) ? (O = k, x = k.getAttribute(l) || k.id) : k.hasAttribute(t) && (x = k.getAttribute(t), O = x ? document.getElementById(x) : null), !x || !O) return;
      const M = document.querySelectorAll("[" + t + '="' + x + '"]');
      for (let N = 0; N < M.length; N++) {
        const B = M[N][e];
        B && !B._destroyed && !B._delegated && T(B).values.length > 0 && B._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(k) {
        return !!At(k, "filter") || !!p(k);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", o = "data-ashlar-search-items", u = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", d = "data-ashlar-search-hide", s = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const l = {
    "data-ashlar-search": { type: "string", effect: L, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: L, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: L, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, g = J(l);
  function m(A) {
    const v = At(A, "search");
    if (v) return v;
    if (A.id) {
      const w = document.querySelector("[" + n + '="' + A.id + '"]');
      if (w) {
        const b = At(w, "search");
        if (b) return b;
      }
    }
    return null;
  }
  function _(A) {
    const v = qt(A, "search");
    if (v) return v;
    if (A.id) {
      const w = document.querySelector("[" + n + '="' + A.id + '"]');
      if (w) {
        const b = qt(w, "search");
        if (b) return b;
      }
    }
    return null;
  }
  function f(A) {
    return A.matches("input, textarea") ? A : A.querySelector("input, textarea");
  }
  function y(A, v) {
    const w = A.childNodes;
    for (let b = 0; b < w.length; b++) {
      const S = w[b];
      if (S.nodeType === 3) {
        v.push(S.nodeValue);
        continue;
      }
      S.nodeType === 1 && (S.hasAttribute(i) || y(S, v));
    }
  }
  function h(A) {
    if (A._ashlarSearchText !== void 0) return A._ashlarSearchText;
    const v = [];
    y(A, v);
    const w = Ki(v);
    return A._ashlarSearchText = w, w;
  }
  function c(A, v) {
    if (!A.id) return;
    const w = document.querySelectorAll("[" + n + '="' + A.id + '"]');
    for (const b of w) {
      const S = f(b);
      S && S.value !== v && (S.value = v);
    }
  }
  function p(A) {
    this.dom = A, this.term = A.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const v = this;
    return this.nsKey = m(A), this.hashEnabled = !!this.nsKey, this.queryParam = _(A), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ct(function() {
      !v._destroyed && !v._delegated && v._applyDomFilter();
    }), this._onHashChange = function() {
      if (v._destroyed || !v.hashEnabled) return;
      const w = rt(v.nsKey), b = v.dom.getAttribute(t) || "";
      w !== null && w !== b ? v.dom.setAttribute(t, w) : w === null && b !== "" && v.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (v._destroyed || !v.queryEnabled) return;
      const w = bt(v.queryParam) || "", b = v.dom.getAttribute(t) || "";
      w !== b && v.dom.setAttribute(t, w);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), lt(function() {
      if (!v._destroyed) {
        if (v.hashEnabled) {
          const w = rt(v.nsKey);
          if (w !== null && w !== v.term) {
            v.term = w, v.dom.setAttribute(t, w), c(v.dom, w), v._apply();
            return;
          }
        } else if (v.queryEnabled) {
          const w = bt(v.queryParam);
          if (w !== null && w !== v.term) {
            v.term = w, v.dom.setAttribute(t, w), c(v.dom, w), v._apply();
            return;
          }
        }
        ne(v.term) && (c(v.dom, v.term), v._apply());
      }
    }), this;
  }
  p.prototype._apply = function() {
    const A = this.dom, v = ne(this.term), w = Cn(v);
    this.hashEnabled ? ut(this.nsKey, this.term ? this.term : null) : this.queryEnabled && ce(this.queryParam, this.term ? this.term : null);
    const b = Wi(A.getAttribute(u)), S = $(A, "ashlar-search:change", {
      term: v,
      tokens: w,
      targetId: A.id,
      fields: b
    });
    this._delegated = S.defaultPrevented, !S.defaultPrevented && this._applyDomFilter(w);
  }, p.prototype._applyDomFilter = function(A) {
    const v = this.dom, w = A !== void 0 ? A : Cn(ne(this.term)), b = v.getAttribute(o), S = b ? v.querySelectorAll(b) : v.children;
    for (let C = 0; C < S.length; C++) {
      const R = S[C];
      if (R.hasAttribute(i)) {
        R.hasAttribute(d) && R.removeAttribute(d);
        continue;
      }
      const k = w.length > 0 && !va(h(R), w), I = R.hasAttribute(d);
      k && !I ? R.setAttribute(d, "true") : !k && I && R.removeAttribute(d);
    }
  }, p.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function E(A) {
    if (this.dom = A, Y(this, A, g), this.input = f(A), this._attachHandler(), this.input && this.input.value.trim()) {
      const v = this;
      lt(function() {
        const w = document.getElementById(v.targetId);
        w && ((w.getAttribute(t) || "").trim() || v._write(v.input.value));
      });
    }
    return this;
  }
  E.prototype._write = function(A) {
    const v = document.getElementById(this.targetId);
    v && v.getAttribute(t) !== A && v.setAttribute(t, A);
  }, E.prototype._attachHandler = function() {
    if (!this.input) return;
    const A = this;
    this._onInput = function() {
      A._write(A.input.value);
    }, this.input.addEventListener("input", this._onInput);
  }, E.prototype.destroy = function() {
    this.dom[a] && (this.input && this._onInput && this.input.removeEventListener("input", this._onInput), delete this.dom[a]);
  };
  function T(A) {
    const v = A.getAttribute("data-ashlar-search-clear-for");
    if (v) {
      const R = document.getElementById(v), k = document.querySelector("[" + n + '="' + v + '"]'), I = k ? f(k) : null;
      return { target: R, input: I };
    }
    const w = A.closest("[" + t + "]");
    if (w) {
      const R = w.id ? document.querySelector("[" + n + '="' + w.id + '"]') : null, k = R ? f(R) : null;
      return { target: w, input: k };
    }
    const b = A.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (b) {
      const R = b.getAttribute("data-ashlar-table-source") || b.getAttribute("data-ashlar-list-source"), k = R ? document.getElementById(R) : null;
      if (k && k.hasAttribute(t)) {
        const I = document.querySelector("[" + n + '="' + R + '"]'), x = I ? f(I) : null;
        return { target: k, input: x };
      }
    }
    const S = A.closest("[" + n + "]");
    if (S) {
      const R = S.getAttribute(n), k = R ? document.getElementById(R) : null, I = f(S);
      return { target: k, input: I };
    }
    const C = A.parentElement;
    if (C) {
      const R = C.querySelector("[" + n + "]");
      if (R) {
        const k = R.getAttribute(n), I = k ? document.getElementById(k) : null, x = f(R);
        return { target: I, input: x };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(A) {
    const v = A.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!v) return;
    const w = T(v);
    !w.target && !w.input || (A.preventDefault(), w.input && (w.input.value = "", w.input.focus()), w.target && w.target.setAttribute(t, ""));
  });
  function L(A, v) {
    const w = A[e];
    if (!w || w._destroyed) return;
    if (v === s) {
      w._onHashChange && window.removeEventListener("hashchange", w._onHashChange), w.nsKey = m(A), w.hashEnabled = !!w.nsKey, w.hashEnabled && window.addEventListener("hashchange", w._onHashChange);
      return;
    }
    if (v === r) {
      w._onPopState && window.removeEventListener("popstate", w._onPopState), w.queryParam = _(A), w.queryEnabled = !!w.queryParam, w.queryEnabled && window.addEventListener("popstate", w._onPopState);
      return;
    }
    const b = A.getAttribute(t) || "";
    b !== w.term && (w.term = b, c(A, b), w._apply());
  }
  j(t, e, p, "ashlar-search", {
    attributes: l,
    onSubtreeChange: function(A, v) {
      const w = v.target;
      w && w._ashlarSearchText !== void 0 && delete w._ashlarSearchText, w && w.parentElement && w.parentElement._ashlarSearchText !== void 0 && delete w.parentElement._ashlarSearchText;
      const b = A[e];
      if (b && !b._destroyed && !b._delegated && ne(b.term) && (v.addedNodes.length > 0 || v.removedNodes.length > 0)) {
        for (let S = 0; S < v.addedNodes.length; S++) {
          const C = v.addedNodes[S];
          C._ashlarSearchText !== void 0 && delete C._ashlarSearchText;
        }
        b._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(A) {
        return !!m(A) || !!_(A);
      }
    }
  }), j(n, a, E, "ashlar-search-control");
})();
function kt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Os(t) {
  const e = kt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function Ms(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function Ns(t, e, n, a) {
  const o = kt(t);
  if (o === "none") return () => 0;
  const u = o === "desc" ? -1 : 1, i = typeof a == "function" ? a : (d) => d;
  return function(d, s) {
    const r = i(d), l = i(s);
    return $e(r, l, e, n) * u;
  };
}
function cn(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function Ps(t, e) {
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
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", o = "data-ashlar-sort-dir", u = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(f, y) {
    return f.getAttribute(y) || null;
  }
  const s = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: d, effect: _, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: d, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: _, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: _, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: _, description: "URL query parameter name for sort state persistence" }
  }, r = J(s), l = /* @__PURE__ */ new WeakMap();
  function g(f, y, h) {
    if (y) {
      const c = f.querySelector('[data-ashlar-field="' + y + '"]');
      return c ? vt(c) : "";
    }
    return h != null && f.cells && f.cells[h] ? vt(f.cells[h]) : vt(f);
  }
  function m(f) {
    this.dom = f, Y(this, f, r);
    const y = f.closest("th");
    this.column = !this.field && y ? y.cellIndex : null, this._state = kt(f.getAttribute(a)), f.hasAttribute(a) || f.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = At(f, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = qt(f, "sort"), this.queryEnabled = !!this.queryParam;
    const h = this;
    this._onClick = function(p) {
      const E = p.target.closest("[" + o + "]");
      if (!E) return;
      const T = kt(E.getAttribute(o));
      h._apply(T);
    }, f.addEventListener("click", this._onClick), this._onSortChange = function(p) {
      if (h._destroyed || !p.detail) return;
      const E = h._resolveTarget();
      if (!(E && (p.target === E || E.contains(p.target)) || p.detail.targetId && p.detail.targetId === h.targetId)) return;
      if (Ms(
        { field: h.field, column: h.column },
        { field: p.detail.field, column: p.detail.column }
      )) {
        const A = kt(p.detail.direction);
        A && f.getAttribute(a) !== A && (h._state = A, f.setAttribute(a, A), h._updateAriaSort(A));
        return;
      }
      f.getAttribute(a) !== "none" && (h._state = "none", f.setAttribute(a, "none"), h._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (h._destroyed || !h.hashEnabled) return;
      const p = rt(h.nsKey), E = yn(p);
      if (E)
        h.field !== null && E.fieldOrColumn === h.field || h.column !== null && String(h.column) === E.fieldOrColumn ? h._state !== E.direction && h._apply(E.direction, !0) : h._state !== "none" && (h._state = "none", f.setAttribute(a, "none"), h._updateAriaSort("none"));
      else if (h._state !== "none") {
        h._state = "none", f.setAttribute(a, "none"), h._updateAriaSort("none");
        const T = h._resolveTarget();
        T && ($(T, "ashlar-sort:change", {
          field: h.field,
          column: h.column,
          direction: "none",
          targetId: h.targetId
        }).defaultPrevented || h._defaultSort(T, "none"));
      }
    }, this._onPopState = function() {
      if (h._destroyed || !h.queryEnabled) return;
      const p = bt(h.queryParam), E = wn(), T = vn(p, E);
      if (T)
        h.field !== null && T.fieldOrColumn === h.field || h.column !== null && String(h.column) === T.fieldOrColumn ? h._state !== T.direction && h._apply(T.direction, !0) : h._state !== "none" && (h._state = "none", f.setAttribute(a, "none"), h._updateAriaSort("none"));
      else if (h._state !== "none") {
        h._state = "none", f.setAttribute(a, "none"), h._updateAriaSort("none");
        const L = h._resolveTarget();
        L && ($(L, "ashlar-sort:change", {
          field: h.field,
          column: h.column,
          direction: "none",
          targetId: h.targetId
        }).defaultPrevented || h._defaultSort(L, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let c = !1;
    if (this.hashEnabled) {
      const p = rt(this.nsKey), E = yn(p);
      E && ((h.field !== null && E.fieldOrColumn === h.field || h.column !== null && String(h.column) === E.fieldOrColumn) && lt(function() {
        h._destroyed || h._apply(E.direction, !0);
      }), c = !0);
    } else if (this.queryEnabled) {
      const p = bt(this.queryParam), E = wn(), T = vn(p, E);
      T && ((h.field !== null && T.fieldOrColumn === h.field || h.column !== null && String(h.column) === T.fieldOrColumn) && lt(function() {
        h._destroyed || h._apply(T.direction, !0);
      }), c = !0);
    }
    if (!c) {
      const p = kt(f.getAttribute(a));
      p && p !== "none" && lt(function() {
        h._destroyed || h._apply(p, !0);
      });
    }
    return this;
  }
  m.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, m.prototype._updateAriaSort = function(f) {
    const y = this.dom.closest("th");
    y && y.setAttribute("aria-sort", Os(f));
  }, m.prototype._apply = function(f, y) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const T = this.dom.closest("th");
      T && T.cellIndex !== void 0 && (this.column = T.cellIndex);
    }
    const h = kt(f);
    this._state = h, this.dom.getAttribute(a) !== h && this.dom.setAttribute(a, h), this._updateAriaSort(h);
    const c = this._resolveTarget();
    if (!c) return;
    const p = {
      field: this.field,
      column: this.column,
      direction: h,
      targetId: this.targetId
    };
    if (!y) {
      if (this.hashEnabled) {
        const T = fa(this.field !== null ? this.field : this.column, h);
        ut(this.nsKey, T);
      } else if (this.queryEnabled) {
        const T = ma(this.field !== null ? this.field : this.column, h);
        ce(this.queryParam, T);
      }
    }
    $(c, "ashlar-sort:change", p).defaultPrevented || this._defaultSort(c, h);
  }, m.prototype._defaultSort = function(f, y) {
    const h = Ps(f, this.itemsSelector);
    if (!h.length) return;
    const c = h[0].parentNode, p = h.filter(function(T) {
      return !cn(T);
    });
    if (!p.length) return;
    l.has(f) || l.set(f, p.slice());
    let E;
    if (y === "none") {
      const T = l.get(f) || p;
      l.delete(f), E = T.filter(function(L) {
        return L.parentNode === c && !cn(L);
      });
    } else {
      const T = this.field, L = this.column, A = p.map(function(S) {
        return { el: S, val: g(S, T, L) };
      }), v = Ge(A.map(function(S) {
        return S.val;
      })), w = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base", numeric: !0 }) : null, b = Ns(y, v, w, function(S) {
        return S.val;
      });
      A.sort(b), E = A.map(function(S) {
        return S.el;
      });
    }
    jn(function() {
      const T = document.createDocumentFragment();
      let L = 0;
      for (let A = 0; A < h.length; A++) {
        const v = h[A];
        cn(v) ? T.appendChild(v) : L < E.length && T.appendChild(E[L++]);
      }
      c.appendChild(T);
    });
  }, m.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function _(f, y) {
    const h = f[e];
    if (!(!h || h._destroyed))
      if (y === n) {
        const c = f.closest("th");
        h.column = !h.field && c ? c.cellIndex : null;
      } else if (y === a) {
        const c = kt(f.getAttribute(a));
        c !== h._state && h._apply(c);
      } else y === u ? (h.hashEnabled && h._onHashChange && window.removeEventListener("hashchange", h._onHashChange), h.nsKey = At(f, "sort"), h.hashEnabled = !!h.nsKey, h.hashEnabled && window.addEventListener("hashchange", h._onHashChange)) : y === i && (h.queryEnabled && h._onPopState && window.removeEventListener("popstate", h._onPopState), h.queryParam = qt(f, "sort"), h.queryEnabled = !!h.queryParam, h.queryEnabled && window.addEventListener("popstate", h._onPopState));
  }
  j(t, e, m, "ashlar-sort", {
    attributes: s,
    persist: {
      attr: a,
      hashActive: function(f) {
        return !!At(f, "sort") || !!qt(f, "sort");
      }
    }
  });
})();
function Fs(t, e, n) {
  const a = Gn(n);
  return a.indexOf("1") === -1 ? !1 : e !== t.width || a !== t.columns;
}
const Cr = {};
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(w) {
    var b;
    (b = w[e]) == null || b._syncSource();
  }
  function d(w) {
    const b = w[e];
    if (!b || !b.isDataDriven || w.getAttribute("data-ashlar-table-source") !== b._boundSource) return;
    const S = w.hasAttribute("data-ashlar-table-window");
    S && !b._windowed ? (clearTimeout(b._initialRequestTimer), b._queryGen++, b._data = [], b._filteredData = [], b._hasInitialSeed = !1, b._enterWindowedMode(), b._kickWindowInitial()) : !S && b._windowed ? (clearTimeout(b._initialRequestTimer), b._exitWindowedMode()) : S && b._cache.configure({ windowSize: b._windowSize });
  }
  function s(w) {
    const b = w[e];
    !b || !b._windowed || b._cache.configure({ pageSize: b._windowPage });
  }
  function r(w) {
    const b = w[e];
    !b || !b._windowed || b._cache.configure({ threshold: b._windowThreshold });
  }
  function l(w) {
    const b = w[e];
    !b || !b._windowed || !(b._declaredTotal >= 0) || b._cache.setGrandTotal(b._declaredTotal);
  }
  const g = {
    "data-ashlar-table": { prop: "name", type: "string", read: Q, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-table-sticky": { type: "boolean", fallback: !0, description: 'Controls sticky positioning of table header, toolbar, and footer (default true; set "false" to opt out)' },
    "data-ashlar-table-row": { type: "marker", description: "Table row template element" },
    "data-ashlar-table-row-id": { type: "string", description: "Record identifier on row element" },
    "data-ashlar-table-row-action": { type: "trigger", description: "Action trigger inside a table row" },
    "data-ashlar-table-col": { type: "string", description: "Column header identifier or field mapping" },
    "data-ashlar-table-cell-attr": { type: "string", description: "Cell attribute template mapping" },
    "data-ashlar-table-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: d, description: "Opt-in server-side sliding window (data-driven mode); value is the resident-row cap" },
    "data-ashlar-table-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: s, description: "Rows requested per page in windowed mode" },
    "data-ashlar-table-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: r, description: "Prefetch margin in rows before an unloaded page boundary in windowed mode" },
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: l, description: "Declared unfiltered grand total for a windowed table" }
  }, m = J(g), _ = /* @__PURE__ */ Object.create(null);
  function f(w) {
    if (typeof Intl > "u") return null;
    const b = Z(w) || "";
    return _[b] ?? (_[b] = new Intl.Collator(b || void 0, { sensitivity: "base" }));
  }
  function y(w, b, S) {
    if (S === null) {
      if (!w.hasAttribute(b)) return;
      w.removeAttribute(b);
    } else {
      if (w.getAttribute(b) === S) return;
      w.setAttribute(b, S);
    }
    b === "value" && "value" in w && (w.value = S === null ? "" : S);
  }
  function h(w) {
    return w.id == null ? null : String(w.id);
  }
  function c(w) {
    const b = [];
    for (let S = w.firstElementChild; S; S = S.nextElementSibling)
      S._ashlarBindings && S._ashlarRecord && b.push(S);
    return b;
  }
  function p(w) {
    const b = $t();
    for (let S = 0; S < w.length; S++) {
      const C = w[S];
      C.style.display !== "none" && b.add(h(C._ashlarRecord), C);
    }
    return b;
  }
  function E(w) {
    const b = $t(), S = /* @__PURE__ */ new Map();
    for (let C = w.firstElementChild; C; C = C.nextElementSibling)
      C._ashlarHtml !== void 0 && (C._ashlarHtmlKey !== null ? b.add(C._ashlarHtmlKey, C) : C._ashlarRecord && S.set(C._ashlarRecord, C));
    return { keyed: b, unkeyed: S };
  }
  function T(w) {
    const b = document.createElement("tbody");
    return b.innerHTML = w.html, b.firstElementChild;
  }
  function L(w) {
    return w.offsetWidth;
  }
  function A(w) {
    const b = document.createElement("tr");
    b.className = "ashlar-table__spacer", b.setAttribute("aria-hidden", "true");
    const S = document.createElement("td");
    return S.setAttribute("colspan", w), S.style.padding = "0", S.style.border = "none", b.appendChild(S), b;
  }
  function v(w) {
    this.dom = w, this._authoredVisibility = /* @__PURE__ */ new Map(), Y(this, w, m), this.table = w.querySelector("table"), this.tbody = w.querySelector("[data-ashlar-table-body]") || w.querySelector("tbody"), this.thead = w.querySelector("thead"), this.ths = Nn(w), this._totalSpan = w.querySelector("[data-ashlar-table-total]"), this._filteredSpan = w.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== w ? this._filteredSpan.parentElement : null), this._loadingIndicator = w.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && dt(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = w.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._lockedFor = null, this._supplied = !1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const b = this;
    return this._onSetSearch = function(S) {
      const C = (S.detail && S.detail.query != null ? S.detail.query : S.detail && S.detail.term != null ? S.detail.term : "").trim();
      if (b.isDataDriven)
        b.currentSearch = C, q(w, "ashlar-table:search", {
          table: b.name,
          query: b.currentSearch
        }), b._requestData();
      else {
        const R = C.toLowerCase();
        if (R === b._searchTerm) return;
        b._searchTerm = R, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), q(w, "ashlar-table:filter", {
          term: b._searchTerm,
          matched: b._filteredData.length,
          total: b._data.length
        });
      }
    }, w.addEventListener("ashlar-table:set-search", this._onSetSearch), this._onSearchChange = function(S) {
      S.target !== w && S.target !== b.table || (S.preventDefault(), b._onSetSearch(S));
    }, w.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      b.isDataDriven ? (b.currentFilters = {}, b.currentSearch = "", q(w, "ashlar-table:clear-filters", { table: b.name }), b._requestData()) : (b._searchTerm = "", b._columnFilters = {}, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), q(w, "ashlar-table:filter", {
        term: "",
        matched: b._filteredData.length,
        total: b._data.length
      }));
    }, w.addEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this._onRequestRelock = function(S) {
      S.target === w && (b._unlockColumnWidths(), b._supplied && (b.table.style.width = ""), b._colgroup = null, b._supplied = !1, b._lockColumnWidths(), b._virtual && (b._vResized = !0, b._scroll.schedule()));
    }, w.addEventListener("ashlar-table:request-relock", this._onRequestRelock), this._onCollectRows = function(S) {
      S.target !== w || !S.detail || b._windowed || ("rows" in S.detail && b._hasInitialSeed && (S.detail.rows = b._data.map(function(C) {
        return C.el;
      })), "filteredIds" in S.detail && b._virtual && (S.detail.filteredIds = kn(b._filteredData, "data-ashlar-table-row-id", b._hasInitialSeed)));
    }, w.addEventListener("ashlar-table:collect-rows", this._onCollectRows), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this._lockColumnWidths(!0), this;
  }
  v.prototype._bindSourceMode = function(w) {
    const b = this, S = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, S.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(C) {
      const R = C.detail || {};
      if (S.getAttribute("data-ashlar-table-source") !== b._boundSource || Gt(b, R)) return;
      const k = R.data || [], I = R.total != null ? R.total : k.length;
      if (b._hasInitialSeed && !b.isLoaded && k.length === 0 && I === 0)
        return;
      const x = typeof R.search == "string" ? R.search : b.currentSearch;
      if (b._windowed) {
        b._cache.ingest(R) && (b._resultSearch = x, S.classList.remove("ashlar-table--loading"), S.setAttribute("aria-busy", "false"), b._loadingIndicator && dt(b._authoredVisibility, b._loadingIndicator, !0));
        return;
      }
      b._resultSearch = x, b._data = k, b._lastTotal = I, b._lastFiltered = R.filtered != null ? R.filtered : b._data.length, b.totalCount = b._lastTotal, b.visibleCount = b._lastFiltered, b.isLoaded = !0, b._initialLoaded = !0, b._hasInitialSeed = !1, S.classList.remove("ashlar-table--loading"), S.setAttribute("aria-busy", "false"), b._loadingIndicator && dt(b._authoredVisibility, b._loadingIndicator, !0), b._vStart = -1, b._vEnd = -1, b._applyFilterAndSort(), b._render(), b._updateFooter(), q(S, "ashlar-table:rendered", {
        table: b.name,
        total: b.totalCount,
        visible: b.visibleCount
      });
    }, S.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(C) {
      if (S.getAttribute("data-ashlar-table-source") !== b._boundSource || Gt(b, C.detail)) return;
      const R = !!(C.detail && C.detail.loading);
      R && b._windowed && b._initialLoaded || (S.classList.toggle("ashlar-table--loading", R), S.setAttribute("aria-busy", R ? "true" : "false"), R && !b._initialLoaded && (b.isLoaded = !1, b._showLoadingState()), b._loadingIndicator && dt(b._authoredVisibility, b._loadingIndicator, !(R && b._initialLoaded)));
    }, S.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      b._windowed && b._cache.revalidate();
    }, S.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(C) {
      S.getAttribute("data-ashlar-table-source") !== b._boundSource || Gt(b, C.detail) || b._windowed && b._cache.release(C.detail && C.detail.offset);
    }, S.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      b._windowed && b._requestData();
    }, S.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(C) {
      !C.detail || C.detail.field == null || (C.preventDefault(), b.currentSort = C.detail.direction === "none" ? null : { field: C.detail.field, direction: C.detail.direction }, b._requestData());
    }, S.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(C) {
      if (C.target.closest("[data-ashlar-table-select-row]") || C.target.closest("[data-ashlar-table-row-action]") || C.target.closest("a") || C.target.closest("button") || C.ctrlKey || C.metaKey || C.button === 1) return;
      const R = C.target.closest("[data-ashlar-table-row]");
      if (!R) return;
      const k = R.getAttribute("data-ashlar-table-row-id"), I = R._ashlarRecord || {};
      q(S, "ashlar-table:row-click", {
        table: b.name,
        id: k,
        record: I
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(C) {
      const R = C.target.closest("[data-ashlar-table-row-action]");
      if (!R) return;
      const k = R.closest("[data-ashlar-table-row]");
      if (!k) return;
      const I = R.getAttribute("data-ashlar-table-row-action"), x = k.getAttribute("data-ashlar-table-row-id"), O = k._ashlarRecord || {};
      q(S, "ashlar-table:row-action", {
        table: b.name,
        id: x,
        action: I,
        record: O
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), w && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), S.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!b.dom[e] || !document.contains(b.dom) || S.getAttribute("data-ashlar-table-source") !== b._boundSource)) {
        if (b._windowed) {
          b._kickWindowInitial();
          return;
        }
        q(S, "ashlar-table:request-data", {
          queryGen: b._queryGen,
          table: b.name,
          sort: b.currentSort,
          filters: b.currentFilters,
          search: b.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      b.tbody.rows.length > 0 && (b._emptyTbodyObserver.disconnect(), b._emptyTbodyObserver = null, b._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(C) {
      if (!C.detail || C.detail.column == null && C.detail.field == null) return;
      C.preventDefault();
      const R = C.detail.direction === "none" ? null : C.detail.direction;
      let k = C.detail.column;
      if (k == null && C.detail.field != null) {
        for (let I = 0; I < b.ths.length; I++)
          if (b.ths[I].getAttribute("data-ashlar-table-col") === C.detail.field) {
            k = I;
            break;
          }
      }
      b._sortCol = R === null || k == null ? -1 : k, b._sortDir = R, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), q(S, "ashlar-table:sorted", {
        column: k,
        direction: C.detail.direction,
        matched: b._filteredData.length,
        total: b._data.length
      });
    }, S.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(C) {
      if (C.target !== S && C.target !== b.table || (C.preventDefault(), !C.detail)) return;
      const R = C.detail.key, k = C.detail.values || [];
      if (R) {
        if (Qe(R)) {
          b._rangeFilterWarned || (b._rangeFilterWarned = !0, K('[ashlar-table] Range filter "' + R + '" ignored: range filters need a data-store source (data-ashlar-table-source).', S));
          return;
        }
        if (k.length === 0)
          delete b._columnFilters[R];
        else {
          const I = [];
          for (let x = 0; x < k.length; x++)
            I.push(k[x].toLowerCase());
          b._columnFilters[R] = I;
        }
        b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), q(S, "ashlar-table:filter", {
          term: b._searchTerm,
          matched: b._filteredData.length,
          total: b._data.length
        });
      }
    }, S.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, v.prototype._syncSource = function() {
    const w = this.dom.getAttribute("data-ashlar-table-source");
    w !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(b) {
      return b.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = w, this.isDataDriven = w !== null, this._queryGen++, this._data = [], this._filteredData = [], this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), dt(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && _t(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, v.prototype._parseRows = function() {
    const w = this.tbody.rows, b = this.ths;
    this._data = [], w.length > 0 && (this._rowHeight = w[0].offsetHeight || 40), this._lockColumnWidths();
    for (let S = 0; S < w.length; S++) {
      const C = w[S], R = [], k = [], I = [];
      for (let N = 0; N < C.cells.length; N++) {
        const B = C.cells[N], U = B.textContent.trim();
        R[N] = vt(B), k[N] = U.toLowerCase(), B.querySelector("[data-ashlar-table-row-action]") || I.push(U.toLowerCase());
      }
      let x = null;
      if (this.isDataDriven) {
        x = {};
        const N = C.getAttribute("data-ashlar-table-row-id");
        N != null && (x.id = N);
        for (let B = 0; B < b.length; B++) {
          const U = b[B].getAttribute("data-ashlar-table-col");
          if (U) {
            const H = B;
            if (H < C.cells.length) {
              const W = C.cells[H];
              x[U] = vt(W);
            }
          }
        }
      }
      const O = {};
      for (let N = 0; N < C.attributes.length; N++) {
        const B = C.attributes[N];
        if (B.name.startsWith("data-") && !B.name.startsWith("data-ashlar-")) {
          const U = B.name.slice(5);
          U && (O[U] = B.value.toLowerCase());
        }
      }
      const M = {
        values: R,
        rawTexts: k,
        attrs: O,
        searchText: I.join(" "),
        id: this.isDataDriven && x ? x.id : void 0,
        ...x,
        el: C,
        html: C.outerHTML
      };
      C._ashlarRecord = M, this._data.push(M);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, v.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const w = this._data || [], b = this._searchTerm, S = b ? b.split(/\s+/).filter(Boolean) : [], C = this._columnFilters || {}, R = Object.keys(C), k = R.length > 0, I = {};
    if (k)
      for (let x = 0; x < R.length; x++) {
        const O = R[x];
        let M = -1;
        for (let N = 0; N < this.ths.length; N++) {
          const B = this.ths[N];
          if ((B.getAttribute("data-ashlar-table-filter-col") || B.getAttribute("data-ashlar-filter-col") || B.getAttribute("data-ashlar-filter-key") || B.getAttribute("data-ashlar-table-col")) === O) {
            M = N;
            break;
          }
        }
        I[O] = M;
      }
    if (S.length === 0 && !k ? this._filteredData = w.slice() : this._filteredData = w.filter(function(x) {
      if (S.length > 0) {
        for (let O = 0; O < S.length; O++)
          if (!x.searchText || x.searchText.indexOf(S[O]) === -1) return !1;
      }
      if (k)
        for (let O = 0; O < R.length; O++) {
          const M = R[O], N = C[M];
          if (!N || N.length === 0) continue;
          const B = I[M];
          let U = !1;
          if (B !== -1) {
            const H = x.rawTexts && x.rawTexts[B] != null ? x.rawTexts[B] : "", W = x.values && x.values[B] != null ? String(x.values[B]).toLowerCase() : "";
            (N.indexOf(H) !== -1 || N.indexOf(W) !== -1) && (U = !0);
          }
          if (!U && x.attrs && x.attrs[M] !== void 0 && N.indexOf(x.attrs[M]) !== -1 && (U = !0), !U) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const x = this._sortCol, O = this._sortDir === "desc" ? -1 : 1, M = f(this.dom), N = this._filteredData.map(function(U) {
        return U.values ? U.values[x] : void 0;
      }), B = Ge(N);
      this._filteredData.sort(function(U, H) {
        const W = U.values ? U.values[x] : void 0, G = H.values ? H.values[x] : void 0;
        return $e(W, G, B, M) * O;
      });
    }
    this.visibleCount = this._filteredData.length;
  }, v.prototype._lockColumnWidths = function(w) {
    if (!this.table || !this.thead || this._colgroup) return;
    const b = this.dom.clientWidth, S = this.table.querySelector(":scope > colgroup");
    if (S) {
      const x = { natural: this.ths.map(function() {
        return 1;
      }), hostWidth: b, adopted: !0, lock: null };
      if (q(this.dom, "ashlar-table:lock-columns", x), w && !x.lock || (this._colgroup = S, !x.lock)) return;
      const O = S.children;
      x.lock.cols.forEach(function(M, N) {
        O[N].style.width = M;
      }), this.table.style.tableLayout = "fixed", this.table.style.width = x.lock.tableWidth, this._supplied = !0;
      return;
    }
    const C = this.ths.map(L), R = { natural: C, hostWidth: b, adopted: !1, lock: null };
    if (q(this.dom, "ashlar-table:lock-columns", R), !R.lock && (w || getComputedStyle(this.table).tableLayout === "fixed")) return;
    const k = R.lock || ba(C, b);
    if (!k) return;
    const I = document.createElement("colgroup");
    k.cols.forEach(function(x) {
      const O = document.createElement("col");
      O.style.width = x, I.appendChild(O);
    }), this.table.insertBefore(I, this.table.firstChild), this.table.style.tableLayout = "fixed", k.tableWidth && (this.table.style.width = k.tableWidth), this._colgroup = I, this._supplied = !!R.lock, this._lockedFor = { width: this.dom.clientWidth, columns: k.columns };
  }, v.prototype._unlockColumnWidths = function() {
    if (!this._lockedFor) return;
    const w = this._supplied;
    this._colgroup.remove(), this._colgroup = null, this._lockedFor = null, this._supplied = !1, this.table.style.tableLayout = "", w && (this.table.style.width = "");
  }, v.prototype._relockColumnWidths = function() {
    return !this._lockedFor || !Fs(this._lockedFor, this.dom.clientWidth, this.ths.map(L)) ? !1 : (this._unlockColumnWidths(), this._lockColumnWidths(), !0);
  }, v.prototype._render = function() {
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
        this._filteredData.length > Fe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const w = this._filteredData.length;
        w === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : w > Fe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, v.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this, b = this.table && this.table.parentElement || this.tbody, S = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || S.length > 0 && !S[0].html && !S[0].el) {
      const C = this._rowsFor(S, void 0, this._rowTemplate());
      Be(b, function() {
        _t(w.tbody, C);
      });
    } else {
      const C = [];
      for (let R = 0; R < S.length; R++) {
        const k = S[R].el || T(S[R]);
        k && (S[R].el = k, k._ashlarRecord = S[R], C.push(k));
      }
      Be(b, function() {
        _t(w.tbody, C);
      });
    }
    q(this.dom, "ashlar-table:rows-rendered");
  }, v.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const w = this;
    this._rowHeight || (this._windowed ? this._rowHeight = this._measureSampleRow(this._cache.peek()) : this.tbody && this.tbody.rows.length > 0 && !this.tbody.rows[0].hasAttribute("data-ashlar-table-empty") ? this._rowHeight = this.tbody.rows[0].offsetHeight || 40 : this.isDataDriven && this._data.length > 0 && (this._rowHeight = this._measureSampleRow(this._data[0]))), this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = ua({
      host: this.dom,
      body: this.tbody,
      from: this.table.parentElement,
      // onResize runs first in a frame whose width changed; a column hidden or shown by CSS needs no resize.
      onFrame: function() {
        w._relockColumnWidths() && (w._vResized = !0), w._windowed ? w._renderWindowed() : w._renderVirtual();
      },
      // A lock deferred while no header cell had a box happens here; onFrame measures a stale one again.
      onResize: function() {
        w._lockColumnWidths(), w._vResized = !0;
      }
    });
  }, v.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null, this.isDataDriven && !this._supplied && this._unlockColumnWidths());
  }, v.prototype._compileRowBindings = function(w) {
    const b = [], S = Array.from(w.querySelectorAll("[data-ashlar-table-cell-attr]"));
    w.hasAttribute("data-ashlar-table-cell-attr") && S.push(w);
    for (let C = 0; C < S.length; C++) {
      const R = S[C].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let k = 0; k < R.length; k++) {
        const I = R[k].trim().split(":");
        if (I.length !== 2) continue;
        const x = I[1].trim();
        if (Ke(x)) {
          K('[ashlar-table] Refusing to bind unsafe attribute "' + x + '" in data-ashlar-table-cell-attr', S[C]);
          continue;
        }
        const O = S[C].getAttribute(x);
        b.push({ el: S[C], field: I[0].trim(), attr: x, base: O, last: O });
      }
    }
    return w._ashlarBindings = { tokens: Qr(w), cellAttrs: b }, w._ashlarBindings;
  }, v.prototype._rowTemplate = function() {
    const w = '[data-ashlar-template="' + this.name + '-row"]';
    return this.dom.querySelector(w) || document.querySelector(w) || this.dom.querySelector("template[data-ashlar-table-row]");
  }, v.prototype._cloneRow = function(w) {
    const b = w.content.cloneNode(!0), S = b.querySelector("[data-ashlar-table-row]") || b.firstElementChild;
    return S && this._compileRowBindings(S), S;
  }, v.prototype._createTemplateRow = function(w) {
    const b = this._cloneRow(w);
    return !b && wt(this.dom) && K(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), b;
  }, v.prototype._updateRow = function(w, b) {
    b && (w._ashlarBindings || this._compileRowBindings(w), this._bindRow(w, b));
  }, v.prototype._bindRow = function(w, b) {
    w._ashlarRecord = b;
    const S = w._ashlarBindings;
    if (S) {
      pn(S.tokens, b);
      for (let C = 0; C < S.cellAttrs.length; C++) {
        const R = S.cellAttrs[C], k = b[R.field], I = k == null ? R.base : String(k);
        if (je(R.attr) && I !== null && !Mt(I, R.attr)) {
          R.last !== Cr && K('[ashlar-table] Refusing unsafe URL for "' + R.attr + '" in data-ashlar-table-cell-attr', R.el), R.last = Cr, R.el.hasAttribute(R.attr) && R.el.removeAttribute(R.attr);
          continue;
        }
        I !== R.last && (R.last = I, y(R.el, R.attr, I));
      }
      if (S.tokens.texts.length === 0 && S.tokens.attrs.length === 0) {
        S.columns ?? (S.columns = this.ths.flatMap(function(C, R) {
          const k = C.getAttribute("data-ashlar-table-col"), I = w.cells[R];
          return k && I ? [{ field: k, cell: I, initial: Array.from(I.childNodes, function(x) {
            return x.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const C of S.columns) {
          const R = b[C.field], k = R == null ? null : String(R);
          k !== C.last && (C.last = k, k !== null ? C.cell.textContent = k : C.cell.replaceChildren(...C.initial.map(function(I) {
            return I.cloneNode(!0);
          })));
        }
      }
    }
    y(w, "data-ashlar-table-row-id", b.id == null ? null : String(b.id));
  }, v.prototype._ensureSpacers = function(w) {
    if (this._topSpacer) {
      this._topTd.getAttribute("colspan") !== String(w) && (this._topTd.setAttribute("colspan", w), this._bottomTd.setAttribute("colspan", w));
      return;
    }
    this._topSpacer = A(w), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = A(w), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, v.prototype._setSpacers = function(w, b) {
    this._topTd.style.height = w > 0 ? w + "px" : "0px", this._topSpacer.style.display = w > 0 ? "" : "none", this._bottomTd.style.height = b > 0 ? b + "px" : "0px", this._bottomSpacer.style.display = b > 0 ? "" : "none";
  }, v.prototype._growPool = function(w, b) {
    for (; this._rowPool.length < w; ) {
      const S = this._createTemplateRow(b);
      if (!S) break;
      this._rowPool.push(S), this.tbody.insertBefore(S, this._bottomSpacer);
    }
  }, v.prototype._assignPool = function(w, b, S, C) {
    const R = Math.min(S, w.length - b), k = c(this.tbody), I = p(k), x = [], O = [], M = /* @__PURE__ */ new Set();
    for (let H = 0; H < R; H++) {
      const W = h(w[b + H]);
      x.push(W);
      const G = I.take(W);
      G && M.add(G), O.push(G);
    }
    De("ashlar-table", this.name, x, this.tbody);
    const N = k.filter(function(H) {
      return !M.has(H);
    });
    let B = 0;
    const U = [];
    for (let H = 0; H < R; H++) {
      const W = O[H] || N[B++] || this._createTemplateRow(C);
      if (!W) break;
      U.push(W);
    }
    this._rowPool = U, _t(this.tbody, [this._topSpacer].concat(U, [this._bottomSpacer]));
  }, v.prototype._showServerRows = function(w) {
    const b = new Map(this._rowPool.map(function(S) {
      return [S._ashlarRecord, S];
    }));
    this._rowPool = w.map(function(S) {
      const C = S.el || b.get(S) || T(S);
      return C && (S.el = C, C._ashlarRecord = S), C;
    }).filter(Boolean), _t(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, v.prototype._shiftRowPool = function(w) {
    const b = this._rowPool, S = Math.abs(w);
    if (!(S === 0 || S >= b.length))
      if (w > 0) {
        const C = b.splice(0, S);
        for (let R = 0; R < S; R++) this.tbody.insertBefore(C[R], this._bottomSpacer);
        b.push(...C);
      } else {
        const C = b.splice(b.length - S, S), R = b[0];
        for (let k = 0; k < S; k++) this.tbody.insertBefore(C[k], R);
        b.unshift(...C);
      }
  }, v.prototype._measurePoolPitch = function() {
    const w = this._vEnd - this._vStart, b = this._rowPool && this._rowPool[w - 1];
    return b ? (b.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / w : 0;
  }, v.prototype._nextVirtualWindow = function(w, b) {
    if (!w) return null;
    const S = this._scroll.metrics();
    let C = S.offset;
    if (this._vResized) {
      const I = b.call(this);
      I && (this._vResized = !1, I !== this._rowHeight && (this._rowHeight = I, this._vStart = -1, this._vTop > 0 && (C = this._vTop * I)));
    }
    if (!this._rowHeight) return null;
    this._vTop = C / this._rowHeight;
    const R = ca(C, S.height, this._rowHeight, w);
    if (R.start === this._vStart && R.end === this._vEnd) return null;
    const k = this._vStart;
    return this._vStart = R.start, this._vEnd = R.end, { vw: R, prevStart: k, scrollDelta: C - S.offset };
  }, v.prototype._renderVirtual = function() {
    const w = this._filteredData, b = w.length, S = this._nextVirtualWindow(b, this._measurePoolPitch);
    if (!S) return;
    const C = S.vw, R = C.start, k = C.end, I = S.prevStart, x = I >= 0, O = this.ths.length || 1, M = k - R;
    this._ensureSpacers(O), this._rowPool || (this._rowPool = []);
    const N = this._hasInitialSeed, B = N ? null : this._rowTemplate();
    if (N)
      this._showServerRows(w.slice(R, k)), this._setSpacers(C.topPadding, C.bottomPadding);
    else if (!B)
      this._setSpacers(C.topPadding, C.bottomPadding), this._rowPool = this._rowsFor(w.slice(R, k), O, null), _t(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      x ? (this._growPool(M, B), this._shiftRowPool(R - I)) : this._assignPool(w, R, M, B), this._setSpacers(C.topPadding, C.bottomPadding);
      for (let U = 0; U < this._rowPool.length; U++) {
        const H = this._rowPool[U], W = R + U;
        if (U < M && W < b) {
          H.style.display && (H.style.display = "");
          const G = w[W];
          if (x && H._ashlarRecord === G) continue;
          this._updateRow(H, G);
        } else H.style.display !== "none" && (H.style.display = "none");
      }
    }
    q(this.dom, "ashlar-table:rows-rendered"), this._lockColumnWidths(), S.scrollDelta && this._scroll.scrollBy(S.scrollDelta);
  }, v.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let b = null, S = it(this.dom, this.name + "-loading", "ashlar-table") || it(this.dom, "table-loading", "ashlar-table");
    if (!S) {
      const C = this.dom.querySelector("template[data-ashlar-table-loading]");
      C && (S = document.importNode(C.content, !0));
    }
    if (S)
      if (S.tagName === "TR")
        b = S;
      else {
        const C = document.createElement("td");
        C.setAttribute("colspan", String(w)), C.appendChild(S);
        const R = document.createElement("tr");
        R.appendChild(C), b = R;
      }
    b ? (b.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(b)) : this.tbody.replaceChildren();
  }, v.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let b = null, S = null;
    if (this.isDataDriven) {
      const C = this._lastTotal != null ? this._lastTotal : this._data.length, k = this.visibleCount === 0 && C > 0, I = k ? this.name + "-empty-filtered" : this.name + "-empty";
      if (S = it(this.dom, I, "ashlar-table") || it(this.dom, k ? "table-empty-filtered" : "table-empty", "ashlar-table"), !S) {
        const x = this.dom.querySelector("template[data-ashlar-table-empty]");
        if (x) {
          const O = k ? "search" : "initial", M = x.content.querySelector('[data-ashlar-table-empty-when="' + O + '"]') || x.content.firstElementChild;
          M && (S = document.importNode(M, !0));
        }
      }
    } else if (S = it(this.dom, this.name + "-empty", "ashlar-table") || it(this.dom, "table-empty", "ashlar-table"), !S) {
      const C = this.dom.querySelector("template[data-ashlar-table-empty]");
      C && (S = document.importNode(C.content, !0));
    }
    if (S)
      if (S.tagName === "TR")
        b = S;
      else {
        const C = document.createElement("td");
        C.setAttribute("colspan", String(w)), C.appendChild(S);
        const R = document.createElement("tr");
        R.appendChild(C), b = R;
      }
    b ? (b.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(b)) : this.tbody.replaceChildren(), q(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, v.prototype._markHtmlRow = function(w, b) {
    w._ashlarRecord = b, b.id != null && y(w, "data-ashlar-table-row-id", String(b.id));
  }, v.prototype._buildRow = function(w, b) {
    if (b) {
      const S = this._cloneRow(b);
      if (S)
        return this._bindRow(S, w), S;
    }
    if (w && w.html) {
      const S = T(w);
      return S && (S._ashlarHtml = w.html, S._ashlarHtmlKey = le(w, "data-ashlar-table-row-id"), this._markHtmlRow(S, w)), S;
    }
    return wt(this.dom) && K(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, v.prototype._rowsFor = function(w, b, S) {
    const C = S ? p(c(this.tbody)) : null, R = S ? null : E(this.tbody), k = [], I = [];
    let x = !1;
    for (let O = 0; O < w.length; O++) {
      const M = w[O];
      if (M === null) {
        I.push(this._buildPlaceholderRow(b));
        continue;
      }
      if (S) {
        const N = h(M);
        k.push(N);
        let B = C.take(N);
        B ? this._bindRow(B, M) : B = this._buildRow(M, S), B && I.push(B);
      } else if (M && M.html) {
        const N = le(M, "data-ashlar-table-row-id");
        k.push(N);
        let B = null;
        if (N !== null) {
          const U = R.keyed.take(N);
          U && U._ashlarHtml === M.html && (B = U);
        } else {
          const U = R.unkeyed.get(M);
          U && U._ashlarHtml === M.html && (R.unkeyed.delete(M), B = U);
        }
        B || (B = T(M), B && (B._ashlarHtml = M.html, B._ashlarHtmlKey = N)), B && (this._markHtmlRow(B, M), I.push(B));
      } else x || (x = !0, wt(this.dom) && K(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return De("ashlar-table", this.name, k, this.tbody), I;
  }, v.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Ur(this, "ashlar-table:request-data", "table");
  }, v.prototype._enterWindowedMode = function() {
    const w = this, b = this.dom;
    this._onCacheChange = function() {
      w._cache !== S || b.getAttribute("data-ashlar-table-source") !== w._boundSource || (w.totalCount = w._cache.grandTotal, w.visibleCount = w._cache.logicalTotal, w._lastTotal = w._cache.grandTotal, w.isLoaded = !0, w._initialLoaded = !0, w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), q(b, "ashlar-table:rendered", {
        table: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      }));
    }, this._renderBatch = Ct(this._onCacheChange);
    const S = this._cache = oa({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(C, R, k) {
        b.getAttribute("data-ashlar-table-source") === w._boundSource && q(b, "ashlar-table:request-data", {
          table: w.name,
          sort: C.sort,
          filters: C.filters,
          search: C.search,
          offset: R,
          limit: k,
          queryGen: w._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0;
  }, v.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const w = this._declaredTotal > 0 ? this._declaredTotal : this._data.length;
      this._cache.ingest({ data: this._data, offset: 0, total: w, filtered: w });
    } else
      this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, v.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null;
  }, v.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, v.prototype._measureSampleRow = function(w) {
    const b = w ? this._buildRow(w, this._rowTemplate()) : null;
    if (!b || !this.tbody) return 0;
    this.tbody.appendChild(b), q(this.dom, "ashlar-table:rows-rendered");
    const S = b.offsetHeight || 40;
    return b.remove(), S;
  }, v.prototype._buildPlaceholderRow = function(w) {
    const b = document.createElement("tr");
    b.className = "ashlar-table__placeholder", b.setAttribute("aria-hidden", "true"), b.style.height = this._rowHeight + "px";
    const S = document.createElement("td");
    return S.setAttribute("colspan", w), b.appendChild(S), b;
  }, v.prototype._renderWindowed = function() {
    const w = this._cache;
    if (this.isLoaded && w.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    this._virtual || this._enableVirtualScroll();
    const b = this._nextVirtualWindow(w.logicalTotal, function() {
      return this._measureSampleRow(w.peek());
    });
    if (!b) return;
    const S = b.vw, C = this.ths.length || 1, R = [];
    for (let k = S.start; k < S.end; k++) R.push(w.has(k) ? w.get(k) : null);
    this._ensureSpacers(C), this._setSpacers(S.topPadding, S.bottomPadding), _t(this.tbody, [this._topSpacer].concat(this._rowsFor(R, C, this._rowTemplate()), [this._bottomSpacer])), q(this.dom, "ashlar-table:rows-rendered"), this._lockColumnWidths(), b.scrollDelta && this._scroll.scrollBy(b.scrollDelta), w.ensure(S.start, S.end);
  }, v.prototype._updateFooter = function() {
    let w = 0, b = 0;
    this.isDataDriven ? (w = this._lastTotal != null ? this._lastTotal : this._data.length, b = this.visibleCount) : (w = this._data.length, b = this._filteredData.length);
    const S = b < w;
    this._totalSpan && Re(this._totalSpan, w), this._filteredSpan && Re(this._filteredSpan, S ? b : null), this._filteredWrap && dt(this._authoredVisibility, this._filteredWrap, !S);
  }, v.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, v.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const w = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), w && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-relock", this._onRequestRelock), this.dom.removeEventListener("ashlar-table:collect-rows", this._onCollectRows), this._unbindSourceMode(), this._unlockColumnWidths(), this._colgroup = null, this._supplied && (this.table.style.width = ""), this._supplied = !1, this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const b of Array.from(this._authoredVisibility.keys())) It(this._authoredVisibility, b);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, j(t, e, v, "ashlar-table", {
    attributes: g
  });
})();
function Bs(t, e) {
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
function Us(t) {
  return t.map(Math.round).join(",");
}
function Hs(t, e, n, a) {
  const o = t + e, u = Math.max(n.min, o - a.max), i = Math.min(n.max, o - a.min);
  return u > i ? { min: t, max: t } : { min: u, max: i };
}
function Lr(t, e, n, a) {
  if (a !== "adjacent") return { j: -1, min: n[t].min, max: n[t].max };
  const o = e.findIndex(function(i, d) {
    return d > t && i > 0;
  });
  if (o === -1) return { j: -1, min: e[t], max: e[t] };
  const u = Hs(e[t], e[o], n[t], n[o]);
  return { j: o, min: u.min, max: u.max };
}
function xr(t, e, n, a) {
  const o = [];
  if (e.forEach(function(i, d) {
    i > 0 && o.push(Math.min(a[d].max, Math.max(a[d].min, t[d])));
  }), !o.length) return null;
  const u = o.reduce(function(i, d) {
    return i + d;
  }, 0);
  return {
    columns: Gn(e),
    cols: o.map(function(i) {
      return n === "adjacent" ? (i / u * 100).toFixed(3) + "%" : i + "px";
    }),
    tableWidth: n === "adjacent" ? "" : u + "px"
  };
}
(function() {
  const t = "data-ashlar-table-resize", e = "ashlarTableResize", n = "data-ashlar-table-resize-widths", a = "data-ashlar-table-resize-min", o = "data-ashlar-table-resize-max", u = "data-ashlar-table-resize-label";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function d(y) {
    const h = y[e];
    if (h) {
      if (!y.hasAttribute(t)) {
        h.destroy();
        return;
      }
      h._sync();
    }
  }
  function s(y) {
    var h;
    (h = y[e]) == null || h._syncWidths();
  }
  function r(y) {
    var h;
    (h = y[e]) == null || h._syncLabels();
  }
  const l = {
    "data-ashlar-table-resize": { prop: "_mode", type: "enum", values: ["independent", "adjacent"], fallback: "", effect: d, description: "Opt-in column resize: independent (the table width follows) or adjacent (the next column gives or takes the difference)" },
    "data-ashlar-table-resize-widths": { prop: "_widths", type: "string", fallback: "", effect: s, description: "Column widths in pixels, comma-separated, one per column-header cell; written when a resize ends, persistable" },
    "data-ashlar-table-resize-min": { type: "float", description: "Minimum width in pixels of a resizable column (on its <th>)" },
    "data-ashlar-table-resize-max": { type: "float", description: "Maximum width in pixels of a resizable column (on its <th>)" },
    "data-ashlar-table-resize-label": { type: "string", effect: r, description: "Accessibility label of the resize handles, followed by the name of the column" },
    "data-ashlar-table-resize-handle": { type: "marker", description: "Resize handle written into a resizable <th> by the component" }
  }, g = J(l);
  function m(y) {
    const h = document.createTreeWalker(y, NodeFilter.SHOW_TEXT);
    for (; h.nextNode(); ) {
      const c = h.currentNode.data.trim();
      if (c) return c;
    }
    return "";
  }
  function _(y) {
    if (y[e]) return y[e];
    y[e] = this, this.dom = y, Y(this, y, g), this.table = y.querySelector("table"), this.ths = Nn(y), this._handles = [], this._drag = null, this._adopted = null;
    const h = this;
    return this._scheduleAria = Ct(function() {
      h._syncAria();
    }), this._onLockColumns = function(c) {
      if (c.target !== y || !c.detail) return;
      const p = c.detail;
      if (h._adopted = p.adopted, !h._mode) return;
      h._scheduleAria();
      const E = h._storedWidths();
      if (E) {
        if (p.adopted && !h._authoredColsMatch()) return;
        p.lock = xr(E, p.natural, h._mode, h._limits());
      } else !p.adopted && getComputedStyle(h.table).tableLayout === "fixed" && (p.lock = ba(p.natural, p.hostWidth));
    }, y.addEventListener("ashlar-table:lock-columns", this._onLockColumns), this._sync(), this;
  }
  _.prototype._colgroup = function() {
    return this.table ? this.table.querySelector(":scope > colgroup") : null;
  }, _.prototype._limits = function() {
    return this.ths.map(function(y) {
      const h = parseFloat(getComputedStyle(y).minWidth) || 0, c = Oe(y, a, Math.max(40, h));
      return { min: c, max: Math.max(c, Oe(y, o, 1 / 0)) };
    });
  }, _.prototype._storedWidths = function() {
    return this._mode ? Bs(this._widths, this.ths.length) : null;
  }, _.prototype._authoredColsMatch = function() {
    const y = this._colgroup();
    return y.children.length === this.ths.length ? !0 : (K("[ashlar-table-resize] Column resize needs one <col> per column-header cell in the authored <colgroup>.", y), !1);
  }, _.prototype._requestRelock = function() {
    q(this.dom, "ashlar-table:request-relock");
  }, _.prototype._relockIfNeeded = function() {
    (this._storedWidths() || this._colgroup()) && this._requestRelock();
  }, _.prototype._syncWidths = function() {
    this._mode && this._relockIfNeeded();
  }, _.prototype._sync = function() {
    this._disposeHandles();
    const y = this._mode;
    if (!y) {
      this._relockIfNeeded();
      return;
    }
    this._widths && !this._storedWidths() && K('[ashlar-table-resize] Ignoring column widths "' + this._widths + '": expected ' + this.ths.length + " positive numbers, comma-separated.", this.dom), this._relockIfNeeded();
    const h = this, c = this._limits();
    this.ths.forEach(function(p, E) {
      if (p.colSpan > 1 || c[E].min >= c[E].max || y === "adjacent" && E === h.ths.length - 1) return;
      const T = document.createElement("span");
      T.setAttribute("data-ashlar-table-resize-handle", ""), T.setAttribute("role", "separator"), T.setAttribute("aria-orientation", "vertical"), T.setAttribute("tabindex", "0"), T.addEventListener("focus", function() {
        h._syncAria();
      }), p.appendChild(T), h._handles.push({
        el: T,
        i: E,
        resize: Mi(T, {
          onStart: function() {
            return h._startDrag(E);
          },
          onResize: function(L) {
            h._moveDrag(L), T.setAttribute("aria-valuenow", Math.round(L));
          },
          onEnd: function(L) {
            h._endDrag(L);
          }
        })
      });
    }), this._syncLabels(), this._scheduleAria();
  }, _.prototype._syncLabels = function() {
    if (!this._handles.length) return;
    const y = this.dom.getAttribute(u) || "Resize column", h = this.ths;
    this._handles.forEach(function(c) {
      c.el.setAttribute("aria-label", [y, m(h[c.i])].filter(Boolean).join(": "));
    });
  }, _.prototype._syncAria = function() {
    if (!this._handles.length) return;
    const y = this._mode, h = this.ths.map(f), c = this._limits();
    this._handles.forEach(function(p) {
      const E = Lr(p.i, h, c, y);
      p.el.setAttribute("aria-valuemin", Math.round(E.min)), p.el.setAttribute("aria-valuemax", Math.round(Math.min(E.max, Number.MAX_SAFE_INTEGER))), p.el.setAttribute("aria-valuenow", h[p.i]);
    });
  }, _.prototype._disposeHandles = function() {
    this._handles.forEach(function(y) {
      y.resize.destroy(), y.el.remove();
    }), this._handles = [], this._drag = null;
  };
  function f(y) {
    return y.offsetWidth;
  }
  _.prototype._startDrag = function(y) {
    if (this._drag || ((!this._colgroup() || this._adopted === null) && this._requestRelock(), !this._colgroup() || this._adopted === null) || this._adopted && !this._authoredColsMatch()) return !1;
    const h = this._limits(), c = this.ths.map(f), p = Lr(y, c, h, this._mode);
    return this._mode === "adjacent" && p.j === -1 ? !1 : (this._drag = { i: y, j: p.j, start: c, limits: h, live: null, width: this.table.style.width }, { size: c[y], min: p.min, max: p.max });
  }, _.prototype._moveDrag = function(y) {
    const h = this._drag, c = h.start.slice();
    c[h.i] = y, h.j !== -1 && (c[h.j] = h.start[h.i] + h.start[h.j] - y), h.live = c, this._paint(c, h.start, h.limits);
  }, _.prototype._paint = function(y, h, c) {
    const p = this._adopted ? this.ths.map(function() {
      return 1;
    }) : h, E = xr(y, p, this._mode, c), T = this._colgroup().children;
    E.cols.forEach(function(L, A) {
      T[A].style.width !== L && (T[A].style.width = L);
    }), this.table.style.width = E.tableWidth;
  }, _.prototype._endDrag = function(y) {
    const h = this._drag;
    if (this._drag = null, y.canceled) {
      this._paint(h.start, h.start, h.limits), this.table.style.width = h.width, this._scheduleAria();
      return;
    }
    if (!h.live) return;
    const c = this._storedWidths(), p = h.live.map(function(T, L) {
      return h.start[L] > 0 ? T : c ? c[L] : h.limits[L].min;
    }), E = Us(p);
    E !== this._widths && this.dom.setAttribute(n, E);
  }, _.prototype.destroy = function() {
    this.dom[e] === this && (this.dom.removeEventListener("ashlar-table:lock-columns", this._onLockColumns), this._disposeHandles(), delete this.dom[e]);
  }, j(t, e, _, "ashlar-table-resize", {
    attributes: l,
    persist: { attr: n, hashActive: null }
  });
})();
function zs(t) {
  return t.filter(function(e, n) {
    return t.indexOf(e) === n;
  }).join(",");
}
function Ws(t, e, n) {
  const a = t.filter(function(o) {
    return o !== e;
  });
  return n ? a : a.concat(e);
}
function Ks(t, e) {
  const n = /* @__PURE__ */ new Set();
  return e.forEach(function(a, o) {
    a && t.indexOf(a) !== -1 && n.add(o);
  }), n;
}
(function() {
  const t = "data-ashlar-table-columns", e = "ashlarTableColumns", n = "data-ashlar-table-columns-hidden", a = "data-ashlar-table-columns-toggle", o = "data-ashlar-table-col", u = "[data-ashlar-table-columns-toggle]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(m) {
    const _ = m[e];
    _ && !m.hasAttribute(t) && _.destroy();
  }
  function d(m) {
    var _;
    (_ = m[e]) == null || _._apply();
  }
  const s = {
    "data-ashlar-table-columns": { type: "marker", effect: i, description: "Opt-in column visibility on a table host; removing it destroys the component" },
    "data-ashlar-table-columns-hidden": { prop: "_hidden", type: "list", effect: d, description: "Names of the hidden columns (data-ashlar-table-col of the header cells), comma-separated; absent = all visible; persistable" },
    "data-ashlar-table-columns-toggle": { type: "string", description: "Checkbox that shows or hides the column of that name" }
  }, r = J(s);
  function l(m, _) {
    m.hidden !== _ && (m.hidden = _);
  }
  function g(m) {
    if (m[e]) return m[e];
    m[e] = this, this.dom = m, Y(this, m, r), this.table = m.querySelector("table"), this.tbody = m.querySelector("[data-ashlar-table-body]") || m.querySelector("tbody"), this.ths = Nn(m);
    const _ = this;
    return this._onRowsRendered = function(f) {
      f.target === m && _._markRows();
    }, m.addEventListener("ashlar-table:rows-rendered", this._onRowsRendered), this._onToggle = function(f) {
      const y = f.target.closest(u);
      if (!y) return;
      const h = zs(Ws(_._hidden, y.getAttribute(a), y.checked));
      h ? m.setAttribute(n, h) : m.removeAttribute(n);
    }, m.addEventListener("change", this._onToggle), this._apply(), this;
  }
  g.prototype._colgroup = function() {
    return this.table ? this.table.querySelector(":scope > colgroup") : null;
  }, g.prototype._hiddenIndexes = function() {
    return Ks(this._hidden, this.ths.map(function(m) {
      return m.getAttribute(o);
    }));
  }, g.prototype._apply = function() {
    const m = this._hiddenIndexes();
    this._syncBoxes(), this.ths.forEach(function(_, f) {
      l(_, m.has(f));
    }), this._markRows(m), this._colgroup() && q(this.dom, "ashlar-table:request-relock");
  }, g.prototype._syncBoxes = function() {
    const m = this._hidden, _ = this.dom.querySelectorAll(u);
    for (let f = 0; f < _.length; f++) {
      if (_[f].disabled) continue;
      const y = m.indexOf(_[f].getAttribute(a)) === -1;
      _[f].checked !== y && (_[f].checked = y);
    }
  }, g.prototype._markRows = function(m, _) {
    if (!this.tbody) return;
    const f = m || this._hiddenIndexes(), y = this.ths.length, h = _ || this.tbody.rows;
    for (let c = 0; c < h.length; c++) {
      const p = h[c].cells;
      if (p.length === y)
        for (let E = 0; E < y; E++) l(p[E], f.has(E));
    }
  }, g.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this.dom.removeEventListener("ashlar-table:rows-rendered", this._onRowsRendered), this.dom.removeEventListener("change", this._onToggle);
    const m = { rows: null };
    q(this.dom, "ashlar-table:collect-rows", m), this.ths.forEach(function(_) {
      l(_, !1);
    }), this._markRows(/* @__PURE__ */ new Set(), m.rows), delete this.dom[e];
  }, j(t, e, g, "ashlar-table-columns", {
    attributes: s,
    persist: { attr: n, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-table-select", e = "ashlarTableSelect", n = "data-ashlar-table", a = "data-ashlar-table-source", o = "data-ashlar-table-window", u = "data-ashlar-table-select-all-label", i = "data-ashlar-table-select-checked", d = "data-ashlar-table-row-id", s = "[data-ashlar-table-row]", r = "[data-ashlar-table-select-row]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function l(c) {
    const p = c[e];
    p && !c.hasAttribute(t) && p.destroy();
  }
  function g(c) {
    var p;
    (p = c[e]) == null || p._onSource();
  }
  function m(c) {
    var p;
    (p = c[e]) == null || p._syncWindowed();
  }
  function _(c) {
    var p;
    (p = c[e]) == null || p._syncAllLabel();
  }
  const f = {
    "data-ashlar-table-select": { type: "marker", effect: l, description: "Opt-in row selection on a table host; removing it destroys the component" },
    "data-ashlar-table-select-row": { type: "trigger", description: "Row selection checkbox" },
    "data-ashlar-table-select-all": { type: "trigger", description: "Header cell or checkbox that selects every row that passes the table filter" },
    "data-ashlar-table-select-all-label": { type: "string", effect: _, description: "Accessibility label of the select-all checkbox the component creates in a header cell" },
    "data-ashlar-table-select-count": { type: "marker", description: "Footer element that shows the number of selected rows" },
    "data-ashlar-table-select-checked": { type: "marker", description: "Written on each selected row by the component" },
    "data-ashlar-table-source": { type: "string", effect: g, description: "Read from the table: a change of the source clears the selection" },
    "data-ashlar-table-window": { type: "integer", effect: m, description: "Read from the table: windowed mode hides the select-all checkbox" }
  };
  function y(c, p) {
    c.hasAttribute(i) !== p && c.toggleAttribute(i, p);
  }
  function h(c) {
    if (c[e]) return c[e];
    c[e] = this, this.dom = c, this.selectedIds = /* @__PURE__ */ new Set(), this._authoredVisibility = /* @__PURE__ */ new Map(), this._all = null, this._createdAll = !1, this._authoredAll = null, this.tbody = c.querySelector("[data-ashlar-table-body]") || c.querySelector("tbody"), this._countSpan = c.querySelector("[data-ashlar-table-select-count]"), this._countWrap = null, this._countSpan && this._countSpan.parentElement !== c && (this._countWrap = this._countSpan.parentElement);
    const p = this;
    if (this._onRowChange = function(E) {
      const T = E.target.closest(r);
      if (!T) return;
      const L = T.closest(s);
      if (!L) return;
      const A = L.getAttribute(d);
      if (A == null) {
        T.checked = !1;
        return;
      }
      p.selectedIds = Tn(p.selectedIds, A, T.checked), y(L, T.checked), p._updateAll(), p._syncCount(), q(c, "ashlar-table-select:change", {
        table: Q(c, n, ""),
        selectedIds: p.selectedIds,
        count: p.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onRowChange), this._all = c.querySelector('[data-ashlar-table-select-all] input[type="checkbox"]') || c.querySelector("[data-ashlar-table-select-all]"), this._all && this._all.tagName === "TH") {
      const E = document.createElement("input");
      E.type = "checkbox", this._all.appendChild(E), this._all = E, this._createdAll = !0, this._syncAllLabel();
    }
    return this._all && (this._authoredAll = { checked: this._all.checked, indeterminate: this._all.indeterminate }, this._onAll = function() {
      const E = p._all.checked, T = p._filteredIds();
      p.selectedIds = wa(p.selectedIds, T, E);
      const L = Sn(T, p.selectedIds);
      p._all.checked = L.isAllSelected, p._all.indeterminate = L.isIndeterminate, p._markRows();
      const A = Q(c, n, "");
      q(c, "ashlar-table-select:all", { table: A, selected: L.isAllSelected }), q(c, "ashlar-table-select:change", { table: A, selectedIds: p.selectedIds, count: p.selectedCount }), p._syncCount();
    }, this._all.addEventListener("change", this._onAll)), this._onRowsRendered = function(E) {
      E.target === c && p._markRows();
    }, c.addEventListener("ashlar-table:rows-rendered", this._onRowsRendered), this._onRowSetChanged = function(E) {
      E.target === c && p._updateAll();
    }, c.addEventListener("ashlar-table:ready", this._onRowSetChanged), c.addEventListener("ashlar-table:filter", this._onRowSetChanged), c.addEventListener("ashlar-table:rendered", this._onRowSetChanged), this._onRequestClear = function(E) {
      E.target === c && (p.selectedIds = /* @__PURE__ */ new Set(), p._markRows(), p._updateAll(), p._syncCount(), q(c, "ashlar-table-select:change", { table: Q(c, n, ""), selectedIds: p.selectedIds, count: 0 }));
    }, c.addEventListener("ashlar-table-select:request-clear", this._onRequestClear), this._readAuthored(), this._syncWindowed(), this._markRows(), this._updateAll(), this._syncCount(), this;
  }
  Object.defineProperty(h.prototype, "selectedCount", {
    get: function() {
      return this.selectedIds.size;
    }
  }), h.prototype._allRows = function() {
    const c = { rows: null };
    return q(this.dom, "ashlar-table:collect-rows", c), c.rows ? c.rows : this.tbody ? this.tbody.querySelectorAll(s) : [];
  }, h.prototype._syncAllLabel = function() {
    this._createdAll && this._all && this._all.setAttribute("aria-label", this.dom.getAttribute(u) || "Select all");
  }, h.prototype._filteredIds = function() {
    const c = { filteredIds: null };
    if (q(this.dom, "ashlar-table:collect-rows", c), c.filteredIds) return c.filteredIds;
    const p = this.tbody ? this.tbody.querySelectorAll(s) : [], E = [];
    for (let T = 0; T < p.length; T++) {
      const L = p[T].getAttribute(d);
      L != null && E.push(L);
    }
    return E;
  }, h.prototype._readAuthored = function() {
    const c = this._allRows();
    for (let p = 0; p < c.length; p++) {
      if (!c[p].matches(s)) continue;
      const E = c[p].querySelector(r), T = c[p].getAttribute(d);
      E && E.checked && T != null && (this.selectedIds = Tn(this.selectedIds, T, !0));
    }
  }, h.prototype._markRows = function() {
    if (!this.tbody) return;
    const c = this.tbody.querySelectorAll(s);
    for (let p = 0; p < c.length; p++) {
      const E = c[p].getAttribute(d), T = E != null && this.selectedIds.has(E);
      y(c[p], T);
      const L = c[p].querySelector(r);
      L && L.checked !== T && (L.checked = T);
    }
  }, h.prototype._updateAll = function() {
    if (!this._all || !this.tbody) return;
    const c = Sn(this._filteredIds(), this.selectedIds);
    this._all.checked = c.isAllSelected, this._all.indeterminate = c.isIndeterminate;
  }, h.prototype._syncCount = function() {
    if (!this._countSpan) return;
    const c = this.selectedIds.size;
    Re(this._countSpan, c > 0 ? c : null), this._countWrap && dt(this._authoredVisibility, this._countWrap, c === 0);
  }, h.prototype._syncWindowed = function() {
    this._all && (this.dom.hasAttribute(o) && this.dom.hasAttribute(a) ? dt(this._authoredVisibility, this._all, !0) : It(this._authoredVisibility, this._all));
  }, h.prototype._onSource = function() {
    this._syncWindowed(), this.selectedIds = /* @__PURE__ */ new Set(), this._markRows(), this._updateAll(), this._syncCount();
  }, h.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this.dom.removeEventListener("ashlar-table:rows-rendered", this._onRowsRendered), this.dom.removeEventListener("ashlar-table:ready", this._onRowSetChanged), this.dom.removeEventListener("ashlar-table:filter", this._onRowSetChanged), this.dom.removeEventListener("ashlar-table:rendered", this._onRowSetChanged), this.dom.removeEventListener("ashlar-table-select:request-clear", this._onRequestClear), this.tbody && this.tbody.removeEventListener("change", this._onRowChange), this._all && (this._all.removeEventListener("change", this._onAll), Object.assign(this._all, this._authoredAll), It(this._authoredVisibility, this._all), this._createdAll && this._all.remove(), this._all = null);
    const c = this._allRows();
    for (let p = 0; p < c.length; p++) {
      if (!c[p].matches(s)) continue;
      y(c[p], !1);
      const E = c[p].querySelector(r);
      E && (E.checked = !1);
    }
    this._countSpan && (Re(this._countSpan, null), this._countWrap && It(this._authoredVisibility, this._countWrap)), this.selectedIds = /* @__PURE__ */ new Set(), delete this.dom[e];
  }, j(t, e, h, "ashlar-table-select", {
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
    const m = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!m) return;
    const _ = m.tagName === "INPUT" || m.tagName === "TEXTAREA" ? m : m.querySelector('input[type="search"], input[type="text"], input');
    _ && (g.preventDefault(), _.focus());
  });
  function a(g) {
    return !(g.hasAttribute("data-ashlar-search-hide") || g.hasAttribute("data-ashlar-filter-hide") || g.hidden || g.classList && g.classList.contains("hidden") || g.style && g.style.display === "none");
  }
  function o(g) {
    if (g._emptyEl) return g._emptyEl;
    const m = g.dom.querySelector("template[data-ashlar-table-empty]");
    if (!m) return null;
    const _ = m.content.firstElementChild;
    if (!_) return null;
    const f = document.importNode(_, !0);
    f.setAttribute("data-ashlar-table-empty", ""), f.classList.add("hidden"), f.hidden = !0;
    const y = g.dom.querySelector("table");
    return y ? ((y.closest(".table-container") || y).insertAdjacentElement("afterend", f), g._emptyEl = f, f) : null;
  }
  function u(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = o(g);
    if (!f) return;
    const y = m.querySelectorAll("tbody tr");
    let h = !1;
    for (let p = 0; p < y.length; p++) {
      const E = y[p];
      if (!E.hasAttribute("data-ashlar-table-empty") && a(E)) {
        h = !0;
        break;
      }
    }
    y.length > 0 && !h ? (f.classList.remove("hidden"), f.hidden = !1) : (f.classList.add("hidden"), f.hidden = !0);
  }
  function i(g) {
    const m = g.dom.querySelector("table");
    if (!m || m.hasAttribute("data-ashlar-table") || m.parentElement && m.parentElement.hasAttribute("data-ashlar-table") || !g.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = m.querySelector("tbody") || m, y = new MutationObserver(function() {
      u(g);
    });
    y.observe(f, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), g._emptyObserver = y, u(g);
  }
  function d(g) {
    return this.dom = g, this._emptyEl = null, this._emptyObserver = null, l(this), i(this), this;
  }
  function s(g, m) {
    const _ = m ? '[data-ashlar-search-for="' + m + '"]' : "[data-ashlar-search-for]", f = g.querySelector(_) || document.querySelector(_);
    return f ? f.tagName === "INPUT" || f.tagName === "TEXTAREA" ? f : f.querySelector("input, textarea") : null;
  }
  function r(g, m) {
    if (m) {
      const f = g.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (f.length > 0) return f;
      const y = document.querySelectorAll('[data-ashlar-filter="' + m + '"]');
      if (y.length > 0) return y;
    }
    const _ = g.querySelectorAll("[data-ashlar-filter]");
    return _.length > 0 ? _ : document.querySelectorAll("[data-ashlar-filter]");
  }
  function l(g) {
    const m = g.dom;
    function _(f) {
      const y = f.target;
      if (y && y.hasAttribute && (y.hasAttribute("data-ashlar-table") || y.tagName === "TABLE")) return y;
      const h = f.detail && f.detail.targetId || y && y.id;
      if (!h) return null;
      const c = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(h) : h.replace(/(["\\])/g, "\\$1");
      return m.querySelector('[data-ashlar-table-source="' + c + '"]') || m.querySelector('[data-ashlar-table="' + c + '"]') || (m.id === h ? m : null) || document.getElementById(h);
    }
    g._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. The header funnel is not touched either: its active look is
      // CSS on the filter root's own data-ashlar-filter-values, read through the
      // trigger + popover adjacency. What is left is the plain-table empty state.
      filter: function(f) {
        f.detail && _(f) && u(g);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(f) {
        const y = f.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!y) return;
        const h = y.closest("[data-ashlar-table], table") || m.querySelector("[data-ashlar-table], table");
        if (!h) return;
        const c = h.ashlarTable && h.ashlarTable.name || h.id, p = h.getAttribute("data-ashlar-table-source") || h.id, E = p ? document.getElementById(p) || m.querySelector('[data-ashlar-data-coordinator="' + p + '"]') : null;
        if (E && E.hasAttribute("data-ashlar-search"))
          E.setAttribute("data-ashlar-search", "");
        else {
          const A = s(m, p);
          A && A.value !== "" && (A.value = "", A.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const T = E && E.hasAttribute("data-ashlar-data-coordinator") ? E : E && E.closest ? E.closest("[data-ashlar-data-coordinator]") : null;
        T && T.getAttribute("data-ashlar-data-coordinator-search") && T.setAttribute("data-ashlar-data-coordinator-search", "");
        const L = r(m, p);
        for (let A = 0; A < L.length; A++) {
          if (L[A].hasAttribute("data-ashlar-filter-range")) {
            L[A].removeAttribute("data-ashlar-filter-values");
            continue;
          }
          const v = L[A].querySelector("[data-ashlar-filter-reset]");
          if (!v) continue;
          const w = L[A].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!v.checked || w) && (v.checked = !0, v.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        h.ashlarTable && !h.hasAttribute("data-ashlar-table-source") && q(h, "ashlar-table:request-clear-filters", { table: c }), u(g);
      }
    }, m.addEventListener("ashlar-filter:change", g._handlers.filter), m.addEventListener("click", g._handlers.clear);
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._emptyEl && (this._emptyEl.parentNode && this._emptyEl.remove(), this._emptyEl = null), this._handlers && (this.dom.removeEventListener("ashlar-filter:change", this._handlers.filter), this.dom.removeEventListener("click", this._handlers.clear), this._handlers = null), delete this.dom[e]);
  }, j(t, e, d, "ashlar-table-coordinator", {
    attributes: n
  });
})();
(function() {
  const t = "data-ashlar-list", e = "ashlarList", n = "data-ashlar-list-empty";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(A) {
    var v;
    (v = A[e]) == null || v._syncSource();
  }
  function d(A) {
    const v = A[e];
    v && (v._selectable ? v._enableSelection() : v._disableSelection());
  }
  function s(A) {
    const v = A[e];
    if (!v || !v.isDataDriven || A.getAttribute("data-ashlar-list-source") !== v._boundSource) return;
    const w = A.hasAttribute("data-ashlar-list-window");
    w && !v._windowed ? (v._queryGen++, v._data = [], v._filteredData = [], v._hasInitialSeed = !1, v._enterWindowedMode(), v._kickWindowInitial()) : !w && v._windowed ? v._exitWindowedMode() : w && v._windowed && v._cache.configure({ windowSize: v._windowSize });
  }
  function r(A) {
    const v = A[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ pageSize: v._windowPage });
  }
  function l(A) {
    const v = A[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || v._cache.configure({ threshold: v._windowThreshold });
  }
  function g(A) {
    const v = A[e];
    !v || !v.isDataDriven || !v._windowed || !v._cache || !(v._declaredTotal >= 0) || v._cache.setGrandTotal(v._declaredTotal);
  }
  const m = {
    "data-ashlar-list": { prop: "name", type: "string", read: Q, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: Nt, effect: d, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: l, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: g, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, _ = J(m);
  function f(A, v) {
    if (A == null || isNaN(A)) return "";
    try {
      return new Intl.NumberFormat(Z(v)).format(A);
    } catch {
      return String(A);
    }
  }
  function y(A) {
    if (!A) return 0;
    const v = getComputedStyle(A), w = parseFloat(v.marginTop) || 0, b = parseFloat(v.marginBottom) || 0;
    return A.offsetHeight + w + b;
  }
  function h(A) {
    return Array.from(A.children).filter((v) => v.tagName === "TEMPLATE");
  }
  function c(A) {
    return Array.from(A.children).filter((v) => v.tagName !== "TEMPLATE" && !v.classList.contains("ashlar-list__spacer"));
  }
  function p(A) {
    return A.id == null ? null : String(A.id);
  }
  function E(A, v) {
    let w = null;
    for (const b in v)
      (!(b in A) || A[b] !== v[b]) && (w || (w = {}), w[b] = v[b]);
    for (const b in A)
      if (!(b in v) || v[b] === void 0 && A[b] !== void 0) return !1;
    return w;
  }
  function T(A, v) {
    if (!A || !v || typeof v != "object") return !1;
    for (const w in v)
      if (w !== "html" && v[w] != null != (A[w] != null))
        return !1;
    for (const w in A)
      if (w !== "html" && v[w] != null != (A[w] != null))
        return !1;
    return !0;
  }
  function L(A) {
    this.dom = A, this._authoredVisibility = /* @__PURE__ */ new Map(), Y(this, A, _), this.tbody = A.querySelector("[data-ashlar-list-body]") || A, this._boundSource = A.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = A.querySelector("[data-ashlar-list-total]"), this._filteredSpan = A.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== A ? this._filteredSpan.parentElement : null), this._selectedSpan = A.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== A ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const v = this;
    return this._onSetSearch = function(w) {
      const b = (w.detail && w.detail.query != null ? w.detail.query : w.detail && w.detail.term != null ? w.detail.term : "").trim();
      if (v.isDataDriven)
        v.currentSearch = b, q(A, "ashlar-list:search", {
          list: v.name,
          query: v.currentSearch
        }), v._requestData();
      else {
        const S = b.toLowerCase();
        if (S === v._searchTerm) return;
        v._searchTerm = S, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(A, "ashlar-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, A.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(w) {
      w.preventDefault(), v._onSetSearch(w);
    }, A.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      v.isDataDriven ? (v.currentFilters = {}, v.currentSearch = "", q(A, "ashlar-list:clear-filters", { list: v.name }), v._requestData()) : (v._searchTerm = "", v._filters = {}, v._sortField = null, v._sortDir = null, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(A, "ashlar-list:filter", {
        term: "",
        matched: v._filteredData.length,
        total: v._data.length
      }));
    }, A.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      v._selectableActive && (v.selectedIds = /* @__PURE__ */ new Set(), v._restoreSelection(), v._updateFooter(), q(A, "ashlar-list:select", { list: v.name, selectedIds: v.selectedIds, count: 0 }));
    }, A.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = c(this.tbody)), this._bindSourceMode(!0), this;
  }
  L.prototype._bindSourceMode = function(A) {
    const v = this, w = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, w.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(b) {
      const S = b.detail || {};
      if (w.getAttribute("data-ashlar-list-source") !== v._boundSource || Gt(v, S)) return;
      const C = S.data || [], R = S.total != null ? S.total : C.length;
      if (v._hasInitialSeed && !v.isLoaded && C.length === 0 && R === 0)
        return;
      const k = typeof S.search == "string" ? S.search : v.currentSearch;
      if (v._windowed) {
        v._cache.ingest(S) && (v._resultSearch = k, w.classList.remove("ashlar-list--loading"), w.setAttribute("aria-busy", "false"));
        return;
      }
      v._resultSearch = k, v._data = C, v._lastTotal = R, v._lastFiltered = S.filtered != null ? S.filtered : v._data.length, v.totalCount = v._lastTotal, v.visibleCount = v._lastFiltered, v.isLoaded = !0, v._initialLoaded = !0, v._hasInitialSeed = !1, w.classList.remove("ashlar-list--loading"), w.setAttribute("aria-busy", "false"), v._vStart = -1, v._vEnd = -1, v._applyFilterAndSort(), v._render(), v._updateFooter(), q(w, "ashlar-list:rendered", {
        list: v.name,
        total: v.totalCount,
        visible: v.visibleCount
      });
    }, w.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(b) {
      if (w.getAttribute("data-ashlar-list-source") !== v._boundSource || Gt(v, b.detail)) return;
      const S = !!(b.detail && b.detail.loading);
      S && v._windowed && v._initialLoaded || (w.classList.toggle("ashlar-list--loading", S), w.setAttribute("aria-busy", S ? "true" : "false"), S && !v._initialLoaded && (v.isLoaded = !1));
    }, w.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(b) {
      w.getAttribute("data-ashlar-list-source") !== v._boundSource || Gt(v, b.detail) || !v._windowed || !v._cache || v._cache.release(b.detail && b.detail.offset);
    }, w.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !v._windowed || !v._cache || v._cache.revalidate();
    }, w.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !v._windowed || !v._cache || v._requestData();
    }, w.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(b) {
      !b.detail || b.detail.field == null || (b.preventDefault(), v.currentSort = b.detail.direction === "none" ? null : { field: b.detail.field, direction: b.detail.direction }, v._requestData());
    }, w.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(b) {
      if (b.target.closest("[data-ashlar-item-select]") || b.target.closest("[data-ashlar-item-action]") || b.target.closest("a") || b.target.closest("button") || b.ctrlKey || b.metaKey || b.button === 1) return;
      const S = b.target.closest("[data-ashlar-item]");
      if (!S) return;
      const C = S.getAttribute("data-ashlar-item-id"), R = S._ashlarRecord || {};
      q(w, "ashlar-list:item-click", {
        list: v.name,
        id: C,
        record: R
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(b) {
      const S = b.target.closest("[data-ashlar-item-action]");
      if (!S) return;
      const C = S.closest("[data-ashlar-item]");
      if (!C) return;
      const R = S.getAttribute("data-ashlar-item-action"), k = C.getAttribute("data-ashlar-item-id"), I = C._ashlarRecord || {};
      q(w, "ashlar-list:item-action", {
        list: v.name,
        id: k,
        action: R,
        record: I
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), A && c(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : q(w, "ashlar-list:request-data", {
      queryGen: v._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, c(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      c(v.tbody).length > 0 && (v._emptyObserver.disconnect(), v._emptyObserver = null, v._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(b) {
      if (b.preventDefault(), !b.detail) return;
      const S = b.detail.key, C = b.detail.values || [];
      if (S) {
        if (Qe(S)) {
          v._rangeFilterWarned || (v._rangeFilterWarned = !0, K('[ashlar-list] Range filter "' + S + '" ignored: range filters need a data-store source (data-ashlar-list-source).', w));
          return;
        }
        if (C.length === 0)
          delete v._filters[S];
        else {
          const R = [];
          for (let k = 0; k < C.length; k++)
            R.push(C[k].toLowerCase());
          v._filters[S] = R;
        }
        v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(w, "ashlar-list:filter", {
          term: v._searchTerm,
          matched: v._filteredData.length,
          total: v._data.length
        });
      }
    }, w.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(b) {
      if (!b.detail || b.detail.field == null) return;
      b.preventDefault();
      const S = b.detail.direction === "none" ? null : b.detail.direction;
      v._sortField = S === null ? null : b.detail.field, v._sortDir = S, v._applyFilterAndSort(), v._vStart = -1, v._vEnd = -1, v._render(), v._updateFooter(), q(w, "ashlar-list:sorted", {
        field: v._sortField,
        direction: b.detail && b.detail.direction,
        matched: v._filteredData.length,
        total: v._data.length
      });
    }, w.addEventListener("ashlar-sort:change", this._onSort));
  }, L.prototype._syncSource = function() {
    const A = this.dom.getAttribute("data-ashlar-list-source");
    A !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(v) {
      return v.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = A, this.isDataDriven = A !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, L.prototype._parseChildren = function() {
    const A = c(this.tbody);
    this._data = [], A.length > 0 && (this._itemHeight = y(A[0]) || 50);
    for (let v = 0; v < A.length; v++) {
      const w = A[v], b = w.getAttribute("data-ashlar-item-id") || w.getAttribute("id"), S = w.textContent.trim().toLowerCase();
      let C = null;
      if (this.isDataDriven) {
        C = {}, b != null && (C.id = b);
        const x = w.querySelectorAll("[data-ashlar-list-field]");
        for (let O = 0; O < x.length; O++) {
          const M = x[O], N = M.getAttribute("data-ashlar-list-field");
          N && (C[N] = vt(M));
        }
      }
      const R = {}, k = w.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let x = 0; x < k.length; x++) {
        const O = k[x], M = O.getAttribute("data-ashlar-list-field") || O.getAttribute("data-ashlar-field");
        M && (R[M] = vt(O));
      }
      for (let x = 0; x < w.attributes.length; x++) {
        const O = w.attributes[x];
        if (O.name.startsWith("data-") && !O.name.startsWith("data-ashlar-")) {
          const M = O.name.slice(5);
          M && (R[M] = O.value);
        }
      }
      const I = {
        id: b,
        searchText: S,
        fields: R,
        ...C || {},
        el: w,
        html: w.outerHTML
      };
      w._ashlarRecord = I, this._data.push(I);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), q(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, L.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const A = this._searchTerm, v = A ? A.split(/\s+/).filter(Boolean) : [], w = this._filters || {}, b = Object.keys(w).length > 0;
      if (v.length === 0 && !b ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(S) {
        if (v.length > 0 && !v.every(function(R) {
          return S.searchText && S.searchText.indexOf(R) !== -1;
        }))
          return !1;
        if (b)
          for (const C in w) {
            const R = w[C];
            if (R && R.length > 0) {
              const k = S.fields && S.fields[C] !== void 0 ? S.fields[C] : S[C] !== void 0 ? S[C] : null, I = k != null ? String(k).toLowerCase() : "";
              if (R.indexOf(I) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const S = this._sortField, C = this._sortDir === "desc" ? -1 : 1, R = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(x) {
          return x.fields && x.fields[S] !== void 0 ? x.fields[S] : x[S];
        }), I = Ge(k);
        this._filteredData.sort(function(x, O) {
          const M = x.fields && x.fields[S] !== void 0 ? x.fields[S] : x[S], N = O.fields && O.fields[S] !== void 0 ? O.fields[S] : O[S];
          return $e(M, N, I, R) * C;
        });
      }
    }
  }, L.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const A = this._lastTotal, v = this.visibleCount;
        if (A === 0 || this._filteredData.length === 0 || v === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Fe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const A = this._filteredData.length;
        A === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : A > Fe ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, L.prototype._renderAll = function() {
    const A = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const v = this._itemsFor(this._filteredData);
      Be(this.tbody, function() {
        A._mount(v, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const v = this._filteredData, w = [];
      for (let b = 0; b < v.length; b++) {
        const S = v[b].el || this._parseHtmlItem(v[b].html);
        S && (v[b].el = S, S._ashlarRecord = v[b], w.push(S));
      }
      Be(this.tbody, function() {
        A._mount(w, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, L.prototype._spacer = function(A, v) {
    if (v <= 0) return null;
    let w = this[A];
    return w || (w = this[A] = document.createElement(this.isUl ? "li" : "div"), w.className = "ashlar-list__spacer", w.setAttribute("aria-hidden", "true")), w.style.height = v + "px", w;
  }, L.prototype._mount = function(A, v, w) {
    const b = h(this.tbody), S = this._spacer("_spacerTop", v), C = this._spacer("_spacerBottom", w);
    S && b.push(S);
    for (let R = 0; R < A.length; R++) b.push(A[R]);
    C && b.push(C), _t(this.tbody, b);
  }, L.prototype._readGridLayout = function() {
    const A = getComputedStyle(this.tbody), v = A.gridTemplateColumns;
    let w = 1;
    if (v && v !== "none") {
      const S = v.trim().split(/\s+/).filter(Boolean);
      S.length > 0 && (w = S.length);
    }
    const b = parseFloat(A.rowGap);
    return { columns: w, rowGap: isNaN(b) ? 0 : b };
  }, L.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let A = this.tbody.querySelector("[data-ashlar-item]");
      if (A) {
        this._itemHeight = y(A) || 50;
        return;
      }
      const v = this._windowed ? this._cache.peek() : this._data[0];
      v ? A = this._buildItem(v) : this._windowed && (A = this._buildPlaceholderItem()), A && (this._mount([A], 0, 0), this._itemHeight = y(A) || 50, this._mount([], 0, 0));
    } else {
      const A = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      A && (this._itemHeight = y(A) || 50);
    }
  }, L.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const A = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = ua({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        A._windowed ? A._renderWindowed() : A._renderVirtual();
      },
      onResize: function() {
        A._itemHeight = 0, A._measureItemHeight(), A._vStart = -1, A._vEnd = -1;
      }
    });
  }, L.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, L.prototype._nextWindow = function(A) {
    const v = this._scroll.metrics(), w = this._readGridLayout(), b = ca(v.offset, v.height, this._itemHeight + w.rowGap, A, la, w.columns);
    return b.start === this._vStart && b.end === this._vEnd ? null : (this._vStart = b.start, this._vEnd = b.end, b);
  }, L.prototype._renderVirtual = function() {
    const A = this._filteredData;
    if (!this._itemHeight || !A.length) return;
    const v = this._nextWindow(A.length);
    if (v)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(A.slice(v.start, v.end)), v.topPadding, v.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const w = [];
        for (let b = v.start; b < v.end; b++) {
          const S = A[b].el || this._parseHtmlItem(A[b].html);
          S && (A[b].el = S, S._ashlarRecord = A[b], w.push(S));
        }
        this._mount(w, v.topPadding, v.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, L.prototype._buildPlaceholderItem = function() {
    const A = document.createElement(this.isUl ? "li" : "div");
    return A.className = "ashlar-list__placeholder", A.setAttribute("aria-hidden", "true"), A.style.height = this._itemHeight + "px", A;
  }, L.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const A = this._nextWindow(this._cache.logicalTotal);
    if (!A) return;
    const v = [];
    for (let w = A.start; w < A.end; w++) v.push(this._cache.has(w) ? this._cache.get(w) : null);
    this._mount(this._itemsFor(v), A.topPadding, A.bottomPadding), this._cache.ensure(A.start, A.end);
  }, L.prototype._showEmptyState = function() {
    let A = null;
    if (this.isDataDriven) {
      const v = this._lastTotal != null ? this._lastTotal : this._data.length, b = this.visibleCount === 0 && v > 0, S = b ? this.name + "-empty-filtered" : this.name + "-empty";
      if (A = it(this.dom, S, "ashlar-list"), !A) {
        const C = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (C) {
          const R = b ? "search" : "initial", k = C.content.querySelector(`[data-ashlar-empty-when="${R}"]`) || C.content.firstElementChild;
          k && (A = document.importNode(k, !0));
        }
      }
    } else {
      const v = this.dom.querySelector(`template[${n}]`);
      if (v) {
        const w = v.content.firstElementChild;
        w && (A = document.importNode(w, !0));
      }
    }
    if (A)
      if (A.tagName === "LI" || A.tagName === "TR")
        this._mount([A], 0, 0);
      else {
        const v = document.createElement(this.isUl ? "li" : "div");
        v.appendChild(A), this._mount([v], 0, 0);
      }
    else
      this._mount([], 0, 0);
    this._selectable && this._updateSelectAll(), q(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, L.prototype._rowTemplate = function() {
    const A = '[data-ashlar-template="' + this.name + '-row"]';
    return this.dom.querySelector(A) || document.querySelector(A) || this.dom.querySelector("template[data-ashlar-item]");
  }, L.prototype._parseHtmlItem = function(A) {
    if (!A) return null;
    const v = document.createElement(this.isUl ? "ul" : "div");
    return v.innerHTML = A, v.firstElementChild;
  }, L.prototype._itemsFor = function(A) {
    const v = this._rowTemplate(), w = $t(), b = $t(), S = /* @__PURE__ */ new Map(), C = $t();
    for (let I = this.tbody.firstElementChild; I; I = I.nextElementSibling)
      I._ashlarTokens ? w.add(p(I._ashlarSeen), I) : I._ashlarHtml !== void 0 ? I._ashlarHtmlKey !== null ? b.add(I._ashlarHtmlKey, I) : I._ashlarRecord && S.set(I._ashlarRecord, I) : I._ashlarGenerated && C.add(p(I._ashlarSeen), I);
    const R = [], k = [];
    for (let I = 0; I < A.length; I++) {
      const x = A[I];
      if (x === null) {
        k.push(this._buildPlaceholderItem());
        continue;
      }
      if (v) {
        const O = p(x);
        R.push(O);
        const M = w.take(O), N = M && this._reuseItem(M, x) || this._buildTemplateItem(x, v);
        N && k.push(N);
      } else if (x && x.html) {
        const O = le(x, "data-ashlar-item-id");
        R.push(O);
        let M = null;
        if (O !== null) {
          const N = b.take(O);
          N && N._ashlarHtml === x.html && (M = N);
        } else {
          const N = S.get(x);
          N && N._ashlarHtml === x.html && (S.delete(x), M = N);
        }
        M || (M = this._parseHtmlItem(x.html), M && (M._ashlarHtml = x.html, M._ashlarHtmlKey = O)), M && (this._markHtmlItem(M, x), k.push(M));
      } else {
        const O = p(x);
        R.push(O);
        const M = C.take(O), N = M && this._reuseGeneratedItem(M, x) || this._buildGeneratedItem(x);
        N && k.push(N);
      }
    }
    return De("ashlar-list", this.name, R, this.tbody), k;
  }, L.prototype._reuseItem = function(A, v) {
    const w = E(A._ashlarSeen, v);
    return w === !1 ? null : (w !== null && (pn(A._ashlarTokens, v), at(A, w)), this._markItem(A, v), A);
  }, L.prototype._reuseGeneratedItem = function(A, v) {
    if (!T(A._ashlarSeen, v)) return null;
    const w = E(A._ashlarSeen, v);
    return w === !1 ? null : (w !== null && at(A, w), this._markItem(A, v), A);
  }, L.prototype._buildTemplateItem = function(A, v) {
    const w = v.content.cloneNode(!0), b = w.querySelector("[data-ashlar-item]") || w.firstElementChild;
    return b ? (b._ashlarTokens = Qr(b), pn(b._ashlarTokens, A), at(b, A), this._markItem(b, A), b) : null;
  }, L.prototype._buildGeneratedItem = function(A) {
    const v = document.createElement(this.isUl ? "li" : "div");
    if (v.setAttribute("data-ashlar-item", ""), v._ashlarGenerated = !0, A && typeof A == "object") {
      for (const w in A)
        if (w !== "html" && A[w] != null) {
          const b = document.createElement("span");
          b.setAttribute("data-ashlar-field", w), b.textContent = String(A[w]), v.appendChild(b);
        }
    }
    return this._markItem(v, A), v;
  }, L.prototype._buildItem = function(A) {
    const v = this._rowTemplate();
    if (v) {
      const w = this._buildTemplateItem(A, v);
      if (w) return w;
    }
    if (A && A.html) {
      const w = this._parseHtmlItem(A.html);
      return w && (w._ashlarHtml = A.html, w._ashlarHtmlKey = le(A, "data-ashlar-item-id"), this._markHtmlItem(w, A)), w;
    }
    return this._buildGeneratedItem(A);
  }, L.prototype._markItem = function(A, v) {
    A._ashlarRecord = v, (A._ashlarTokens || A._ashlarGenerated) && (A._ashlarSeen = Object.assign({}, v));
    const w = p(v);
    if (w === null ? A.removeAttribute("data-ashlar-item-id") : A.getAttribute("data-ashlar-item-id") !== w && A.setAttribute("data-ashlar-item-id", w), this._selectable) {
      const b = w !== null && this.selectedIds.has(w);
      A.classList.toggle("ashlar-item-selected", b);
      const S = A.querySelector("[data-ashlar-item-select]");
      S && S.checked !== b && (S.checked = b);
    }
  }, L.prototype._markHtmlItem = function(A, v) {
    if (A._ashlarRecord = v, v.id != null) {
      const w = String(v.id);
      A.getAttribute("data-ashlar-item-id") !== w && A.setAttribute("data-ashlar-item-id", w);
    }
    if (this._selectable) {
      const w = A.getAttribute("data-ashlar-item-id"), b = w !== null && this.selectedIds.has(w);
      A.classList.toggle("ashlar-item-selected", b);
      const S = A.querySelector("[data-ashlar-item-select]");
      S && S.checked !== b && (S.checked = b);
    }
  }, L.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const A = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let v = 0; v < A.length; v++) {
      const w = A[v].getAttribute("data-ashlar-item-id"), b = w != null && this.selectedIds.has(String(w));
      A[v].classList.toggle("ashlar-item-selected", b);
      const S = A[v].querySelector("[data-ashlar-item-select]");
      S && (S.checked = b);
    }
    this._updateSelectAll();
  }, L.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const A = this;
    this._onSelectionChange = function(v) {
      const w = v.target.closest("[data-ashlar-item-select]");
      if (!w) return;
      const b = w.closest("[data-ashlar-item]");
      if (!b) return;
      const S = b.getAttribute("data-ashlar-item-id");
      if (S == null) {
        w.checked = !1;
        return;
      }
      A.selectedIds = Tn(A.selectedIds, String(S), w.checked), b.classList.toggle("ashlar-item-selected", w.checked), A._updateSelectAll(), A._updateFooter(), q(A.dom, "ashlar-list:select", {
        list: A.name,
        selectedIds: A.selectedIds,
        count: A.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const v = A._selectAllCheckbox.checked, w = kn(A._filteredData, "data-ashlar-item-id", A._hasInitialSeed);
      A.selectedIds = wa(A.selectedIds, w, v), A._restoreSelection(), q(A.dom, "ashlar-list:select-all", { list: A.name, selected: A._selectAllCheckbox.checked }), q(A.dom, "ashlar-list:select", {
        list: A.name,
        selectedIds: A.selectedIds,
        count: A.selectedIds.size
      }), A._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && dt(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, L.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), It(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds = /* @__PURE__ */ new Set(), this.tbody) {
        const A = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let v = 0; v < A.length; v++) {
          A[v].classList.remove("ashlar-item-selected");
          const w = A[v].querySelector("[data-ashlar-item-select]");
          w && (w.checked = !1);
        }
      }
      for (let A = 0; A < this._data.length; A++) {
        const v = this._data[A] && this._data[A].el;
        if (v) {
          v.classList.remove("ashlar-item-selected");
          const w = v.querySelector("[data-ashlar-item-select]");
          w && (w.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, L.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || this._windowed) return;
    const A = Sn(
      kn(this._filteredData, "data-ashlar-item-id", this._hasInitialSeed),
      this.selectedIds
    );
    this._selectAllCheckbox.checked = A.isAllSelected, this._selectAllCheckbox.indeterminate = A.isIndeterminate;
  }, L.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    Ur(this, "ashlar-list:request-data", "list");
  }, L.prototype._enterWindowedMode = function() {
    const A = this, v = this.dom;
    this._onCacheChange = function() {
      A._cache !== w || v.getAttribute("data-ashlar-list-source") !== A._boundSource || (A.totalCount = A._cache.grandTotal, A.visibleCount = A._cache.logicalTotal, A._lastTotal = A._cache.grandTotal, A.isLoaded = !0, A._initialLoaded = !0, A._vStart = -1, A._vEnd = -1, A._render(), A._updateFooter(), q(v, "ashlar-list:rendered", {
        list: A.name,
        total: A.totalCount,
        visible: A.visibleCount
      }));
    }, this._renderBatch = Ct(this._onCacheChange);
    const w = this._cache = oa({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(b, S, C) {
        v.getAttribute("data-ashlar-list-source") === A._boundSource && q(v, "ashlar-list:request-data", {
          list: A.name,
          sort: b.sort,
          filters: b.filters,
          search: b.search,
          offset: S,
          limit: C,
          queryGen: A._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && dt(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, L.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const A = this._declaredTotal, v = A > 0 ? A : this._data.length;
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
  }, L.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && It(this._authoredVisibility, this._selectAllCheckbox);
  }, L.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, L.prototype._updateFooter = function() {
    let A = 0, v = 0;
    this.isDataDriven ? (A = this._lastTotal != null ? this._lastTotal : this._data.length, v = this.visibleCount) : (A = this._data.length, v = this._filteredData.length);
    const w = v < A;
    if (this._totalSpan && (this._totalSpan.textContent = f(A, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = w ? f(v, this.dom) : ""), this._filteredWrap && dt(this._authoredVisibility, this._filteredWrap, !w), this._selectedSpan) {
      const b = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = b > 0 ? f(b, this.dom) : "", this._selectedWrap && dt(this._authoredVisibility, this._selectedWrap, b === 0);
    }
  }, L.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, L.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const A = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), A && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const v of Array.from(this._authoredVisibility.keys())) It(this._authoredVisibility, v);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, j(t, e, L, "ashlar-list", {
    attributes: m
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(m) {
    const _ = m[e];
    _ && g.call(_);
  }
  const a = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, o = "http://www.w3.org/2000/svg", u = 36, i = 16, d = 2 * Math.PI * i;
  function s(m) {
    return this.dom = m, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, l.call(this), g.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(m, _) {
    const f = document.createElementNS(o, m);
    for (const [y, h] of Object.entries(_))
      f.setAttribute(y, h);
    return f;
  }
  function l() {
    this.svg = r("svg", {
      viewBox: "0 0 " + u + " " + u,
      width: u,
      height: u
    }), this.svg.classList.add("ashlar-circular-progress__svg"), this.trackCircle = r("circle", {
      cx: u / 2,
      cy: u / 2,
      r: i,
      fill: "none",
      "stroke-width": "3"
    }), this.trackCircle.classList.add("ashlar-circular-progress__track"), this.progressCircle = r("circle", {
      cx: u / 2,
      cy: u / 2,
      r: i,
      fill: "none",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-dasharray": d,
      "stroke-dashoffset": d,
      transform: "rotate(-90 " + u / 2 + " " + u / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function g() {
    const m = this.dom.getAttribute("data-ashlar-circular-progress"), _ = this.dom.getAttribute("data-ashlar-circular-progress-max"), f = ya(m, _ || 100), y = d - f.percentage / 100 * d;
    this.progressCircle.setAttribute("stroke-dashoffset", y);
    const h = this.dom.getAttribute("data-ashlar-circular-progress-label"), c = h !== null ? h : Math.round(f.percentage) + "%";
    this.labelEl.textContent = c, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(f.min)), this.dom.setAttribute("aria-valuemax", String(f.max)), this.dom.setAttribute("aria-valuenow", String(f.clampedValue)), this.dom.setAttribute("aria-valuetext", c), q(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: f.value,
      max: f.max,
      percentage: f.percentage
    });
  }
  j(t, e, s, "ashlar-circular-progress", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-sortable", e = "ashlarSortable", n = "data-ashlar-sortable-handle", o = "cubic-bezier(0.4, 0, 0.2, 1)";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const u = {
    "data-ashlar-sortable": { effect: d, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function i(s) {
    this.dom = s, this.isEnabled = s.getAttribute(t) !== "disabled", this._dragging = null, this._handle = null, this._pointerId = null, this._startIndex = -1, this._raf = 0, this._lastEvent = null, this._rects = null, this._listTop = 0, this._animations = /* @__PURE__ */ new Set(), s.setAttribute("aria-roledescription", "sortable list");
    const r = this;
    return this._onPointerDown = function(l) {
      r.isEnabled && r._handlePointerDown(l);
    }, s.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(l) {
      const g = l.target.closest("[" + n + "]");
      !g || !s.contains(g) || (l.preventDefault(), l.stopPropagation());
    }, s.addEventListener("click", this._onHandleClick, !0), this._onPointerMove = function(l) {
      r._lastEvent = l, !r._raf && (r._raf = requestAnimationFrame(function() {
        r._raf = 0, r._handlePointerMove(r._lastEvent);
      }));
    }, this._onPointerUp = function(l) {
      r._handlePointerEnd(l, !0);
    }, this._onPointerCancel = function(l) {
      r._handlePointerEnd(l, !1);
    }, this;
  }
  i.prototype.destroy = function() {
    this.dom[e] && (this._dragging && (this._placeAt(this._startIndex, !1), this._endDrag()), this._cancelAnimations(), this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), this.dom.removeAttribute("aria-roledescription"), delete this.dom[e]);
  }, i.prototype._handlePointerDown = function(s) {
    let r = s.target.closest("[" + n + "]"), l;
    if (r) {
      for (l = r; l && l.parentElement !== this.dom; )
        l = l.parentElement;
      if (!l || l.parentElement !== this.dom) return;
    } else {
      if (this.dom.querySelector("[" + n + "]")) return;
      for (l = s.target; l && l.parentElement !== this.dom; )
        l = l.parentElement;
      if (!l || l.parentElement !== this.dom) return;
      r = l;
    }
    const m = Array.from(this.dom.children).indexOf(l);
    $(this.dom, "ashlar-sortable:before-drag", {
      item: l,
      index: m
    }).defaultPrevented || (s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation(), r.setPointerCapture(s.pointerId), this._cancelAnimations(), this._dragging = l, this._handle = r, this._pointerId = s.pointerId, this._startIndex = m, l.classList.add("ashlar-sortable--dragging"), l.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), q(this.dom, "ashlar-sortable:drag-start", {
      item: l,
      index: m
    }), this._cacheLayout(Array.from(this.dom.children)), r.addEventListener("pointermove", this._onPointerMove), r.addEventListener("pointerup", this._onPointerUp), r.addEventListener("pointercancel", this._onPointerCancel));
  }, i.prototype._handlePointerMove = function(s) {
    this._dragging && (s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation(), this._applyPointer(s.clientY));
  }, i.prototype._applyPointer = function(s) {
    const r = this._dragging, l = Array.from(this.dom.children), g = this.dom.getBoundingClientRect().top - this._listTop;
    let m = 0, _ = null;
    for (let f = 0; f < l.length; f++) {
      const y = l[f];
      if (y === r) continue;
      const h = this._rects.get(y), c = h.top + g, p = c + h.height / 2;
      if (s >= c && s < p) {
        _ = m;
        break;
      }
      if (s >= p && s <= c + h.height) {
        _ = m + 1;
        break;
      }
      m++;
    }
    _ !== null && this._placeAt(_, !0);
  }, i.prototype._placeAt = function(s, r) {
    const l = this._dragging, g = this.dom, m = Array.from(g.children), _ = m.indexOf(l);
    if (s === _) return;
    const f = r && typeof l.animate == "function" && !Xt(), y = f ? this._readRects(m) : null;
    if (this._cancelAnimations(), s > _)
      for (let c = _ + 1; c <= s; c++) g.insertBefore(m[c], l);
    else {
      const c = l.nextElementSibling;
      for (let p = s; p < _; p++) g.insertBefore(m[p], c);
    }
    if (!r) return;
    const h = this._cacheLayout(m);
    f && this._flip(m, y, h);
  }, i.prototype._readRects = function(s) {
    const r = /* @__PURE__ */ new Map();
    for (let l = 0; l < s.length; l++) r.set(s[l], s[l].getBoundingClientRect());
    return r;
  }, i.prototype._cacheLayout = function(s) {
    return this._rects = this._readRects(s), this._listTop = this.dom.getBoundingClientRect().top, this._rects;
  }, i.prototype._flip = function(s, r, l) {
    const g = this;
    for (let m = 0; m < s.length; m++) {
      const _ = s[m], f = r.get(_).top - l.get(_).top;
      if (f === 0) continue;
      const y = _.animate(
        [{ translate: "0 " + f + "px" }, { translate: "0 0" }],
        { duration: 180, easing: o }
      );
      this._animations.add(y), y.onfinish = function() {
        g._animations.delete(y);
      };
    }
  }, i.prototype._cancelAnimations = function() {
    this._animations.forEach(function(s) {
      s.cancel();
    }), this._animations.clear();
  }, i.prototype._handlePointerEnd = function(s, r) {
    if (!this._dragging) return;
    s.preventDefault(), s.stopPropagation(), s.stopImmediatePropagation();
    const l = this._dragging, g = this._startIndex;
    r ? this._applyPointer(s.clientY) : this._placeAt(g, !0);
    const m = Array.from(this.dom.children).indexOf(l);
    this._endDrag(), r && m !== g && q(this.dom, "ashlar-sortable:reordered", {
      item: l,
      oldIndex: g,
      newIndex: m
    });
  }, i.prototype._endDrag = function() {
    const s = this._dragging, r = this._handle;
    this._raf && (cancelAnimationFrame(this._raf), this._raf = 0), r.removeEventListener("pointermove", this._onPointerMove), r.removeEventListener("pointerup", this._onPointerUp), r.removeEventListener("pointercancel", this._onPointerCancel), r.hasPointerCapture(this._pointerId) && r.releasePointerCapture(this._pointerId), s.classList.remove("ashlar-sortable--dragging"), s.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), this._dragging = null, this._handle = null, this._rects = null, this._lastEvent = null;
  };
  function d(s) {
    const r = s[e];
    if (!r) return;
    const l = s.getAttribute(t) !== "disabled";
    l !== r.isEnabled && (r.isEnabled = l, q(s, l ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: s }));
  }
  j(t, e, i, "ashlar-sortable", {
    attributes: u
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: d, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function u(r) {
    if (r[e]) return r[e];
    if (r[e] = this, this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return K("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const g of [this.available, this.selected])
      for (const m of g.children)
        this._initial.push(m);
    this.sync();
    const l = this;
    return this._formReset = he(r, function() {
      l.sync();
    }), this;
  }
  u.prototype.destroy = function() {
    this.dom[e] === this && (this._onChange && this.dom.removeEventListener("change", this._onChange), this._formReset && this._formReset.dispose(), delete this.dom[e]);
  }, u.prototype.enable = function() {
    this.dom.setAttribute(t, "");
  }, u.prototype.disable = function() {
    this.dom.setAttribute(t, "disabled");
  }, u.prototype.sync = function() {
    if (!this.available || !this.selected) return;
    const r = Array.from(this.available.children).concat(Array.from(this.selected.children));
    for (let g = 0; g < r.length; g++)
      this._initial.includes(r[g]) || this._initial.push(r[g]);
    let l = 0;
    for (let g = 0; g < this._initial.length; g++) {
      const m = this._initial[g];
      if (!m.isConnected) continue;
      const _ = m.querySelector('input[type="checkbox"]');
      if (!_) continue;
      let f;
      _.checked ? this.max === null || l < this.max ? (f = this.selected, l++) : (_.checked = !1, f = this.available) : f = this.available, f.appendChild(m);
    }
  }, u.prototype._onChange = function(r) {
    const l = r.target.closest('input[type="checkbox"]');
    if (!l) return;
    const g = l.closest("li");
    if (!g) return;
    const m = g.parentElement;
    if (m !== this.available && m !== this.selected) return;
    if (!this.isEnabled) {
      l.checked = !l.checked;
      return;
    }
    const _ = l.checked ? this.selected : this.available;
    if (m === _) return;
    if (_ === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      l.checked = !l.checked, q(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: g,
        checkbox: l,
        count: this.selected.children.length
      });
      return;
    }
    const f = { item: g, from: m, to: _, checkbox: l };
    if ($(this.dom, "ashlar-picklist:before-move", f).defaultPrevented) {
      l.checked = !l.checked;
      return;
    }
    const y = document.activeElement === l;
    _.appendChild(g), y && l.focus(), q(this.dom, "ashlar-picklist:move", f);
  };
  function i(r) {
    const l = r.getAttribute(a);
    if (l === null || l === "") return null;
    const g = parseInt(l, 10);
    return isNaN(g) || g < 0 ? null : g;
  }
  function d(r) {
    const l = r[e];
    if (!l) return;
    const g = r.getAttribute(t) !== "disabled";
    g !== l.isEnabled && (l.isEnabled = g, q(r, g ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function s(r) {
    const l = r[e];
    l && (l.max = i(r));
  }
  j(t, e, u, "ashlar-picklist", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function u(g, m, _) {
    return g.getAttribute(m) || _;
  }
  function i(g, m, _) {
    const f = parseFloat(g.getAttribute(m));
    return isNaN(f) || f <= 0 ? _ : f;
  }
  function d(g) {
    const m = document.createElement("span");
    return m.setAttribute(a, ""), m.setAttribute("role", "alert"), m.textContent = g, m;
  }
  const s = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: u, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (g, m) => g.getAttribute(m) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = J(s);
  function l(g) {
    this.dom = g, Y(this, g, r), this.revertTimer = null, this._submitted = !1, this.idleEl = g.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = g.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : g.textContent.trim();
    const m = this;
    return this._onClick = function(_) {
      if (!Ot(_))
        if (!m.confirming)
          _.preventDefault(), _.stopImmediatePropagation(), m._enterConfirm();
        else {
          if (m._submitted) return;
          m._submitted = !0, m._reset();
        }
    }, g.addEventListener("click", this._onClick), this;
  }
  l.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const g = this.activeEl ? this.activeEl.textContent.trim() : "";
      g && (this.dom.setAttribute("aria-label", g), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const g = this.dom.querySelector("svg.ashlar-icon use");
      g && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = g.getAttribute("href"), g.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(d(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), q(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, l.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const g = this, m = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      g._reset();
    }, m);
  }, l.prototype._reset = function() {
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
  }, l.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, j(t, e, l, "ashlar-confirm", {
    attributes: s
  });
})();
function Rr(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function Ee(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function js(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
}
function Ir(t, e) {
  return t < e;
}
function qr(t, e) {
  return t > e;
}
function Vs(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const o = /\[(\d+)\]/g;
    for (let u = 0; u < t.length; u++) {
      const i = t[u];
      if (typeof i != "string") continue;
      o.lastIndex = 0;
      let d;
      for (; (d = o.exec(i)) !== null; ) {
        const s = parseInt(d[1], 10);
        s > n && (n = s);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
}
function Gs(t) {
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
function $s(t) {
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
function Qs(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", o = t.indexOf(a);
  return o === -1 ? t : t.slice(0, o) + "[" + n + "]" + t.slice(o + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", o = "data-ashlar-repeater-add", u = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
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
  }, s = J(d), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function l(m) {
    this.dom = m, Y(this, m, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const _ = this;
    return this._onClick = function(f) {
      if (Ot(f)) return;
      const y = f.target.closest("[" + o + "]");
      if (y && _._ownsElement(y)) {
        if (y.disabled) return;
        f.preventDefault(), _.add(null, { focus: !0 });
        return;
      }
      const h = f.target.closest("[" + i + "]");
      if (h && _._ownsElement(h)) {
        if (h.disabled) return;
        f.preventDefault();
        const c = _._resolveItemFromDescendant(h);
        c && _.remove(c, { focusNeighbor: !0 });
      }
    }, m.addEventListener("click", this._onClick), this._onRequestAdd = function(f) {
      if (f.target !== _.dom) return;
      const y = f.detail || {};
      _.add(y.values !== void 0 ? y.values : null, {
        focus: !!y.focus
      });
    }, this._onRequestRemove = function(f) {
      if (f.target !== _.dom || !f.detail) return;
      const y = f.detail.item !== void 0 ? f.detail.item : f.detail.index;
      y != null && _.remove(y, { focusNeighbor: !!f.detail.focusNeighbor });
    }, m.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), m.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(f) {
      f.target === _.listEl && (_.reindex && _._reindexItems(), _._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(f) {
      if (f.target === _.dom) {
        _._handleFill(f.detail);
        return;
      }
      _._form && f.target === _._form && !_.dom.hasAttribute("data-ashlar-fillable") && _._handleFill(f.detail);
    }, m.addEventListener("ashlar-fill", this._onFill), this._form = m.closest("form"), this._form && this._form !== m && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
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
  }), l.prototype._ownsElement = function(m) {
    return !!m && m.closest("[" + t + "]") === this.dom;
  }, l.prototype._getBounds = function() {
    return js(this._minRaw, this._maxRaw);
  }, l.prototype._resolveList = function() {
    const m = this.dom.querySelectorAll("[" + n + "]");
    for (let _ = 0; _ < m.length; _++)
      if (this._ownsElement(m[_])) return m[_];
    return this.dom;
  }, l.prototype._getItems = function() {
    const m = this.listEl.children, _ = [], f = this.listEl === this.dom;
    for (let y = 0; y < m.length; y++) {
      const h = m[y];
      h.tagName !== "TEMPLATE" && (f && !h.hasAttribute(a) || _.push(h));
    }
    return _;
  }, l.prototype._resolveItemFromDescendant = function(m) {
    let _ = m;
    for (; _ && _.parentElement !== this.listEl; )
      _ = _.parentElement;
    return !_ || _.parentElement !== this.listEl || _.tagName === "TEMPLATE" || this.listEl === this.dom && !_.hasAttribute(a) ? null : _;
  }, l.prototype._detectInitialNextIndex = function() {
    const m = this._getItems(), _ = [];
    for (let f = 0; f < m.length; f++) {
      const y = m[f];
      y.hasAttribute(a) || y.setAttribute(a, "");
      const h = y.querySelectorAll("[name]");
      for (let c = 0; c < h.length; c++) {
        const p = h[c].getAttribute("name");
        p && _.push(p);
      }
      this._itemIndices.set(y, f);
    }
    return Vs(_, m.length);
  }, l.prototype._cloneRow = function() {
    const m = this.templateName;
    if (m) {
      const f = this.dom.querySelectorAll('template[data-ashlar-template="' + m + '"]');
      for (let y = 0; y < f.length; y++)
        if (this._ownsElement(f[y]))
          return f[y].content.cloneNode(!0);
      return it(this.dom, m, "ashlar-repeater");
    }
    const _ = this.dom.querySelectorAll("template");
    for (let f = 0; f < _.length; f++)
      if (this._ownsElement(_[f]))
        return _[f].content.cloneNode(!0);
    return We() && K("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, l.prototype._applyTokens = function(m, _) {
    const f = Array.from(m.querySelectorAll("*"));
    f.unshift(m);
    for (let y = 0; y < f.length; y++) {
      const h = f[y], c = h.attributes;
      let p = null;
      for (let E = 0; E < c.length; E++) {
        const T = c[E];
        Rr(T.value) && (p || (p = /* @__PURE__ */ new Map()), p.set(T.name, T.value), h.setAttribute(T.name, Ee(T.value, _)));
      }
      p && this._attrTemplates.set(h, p), h.id && (!p || !p.has("id")) && document.getElementById(h.id) && h.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const y = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      for (; y.nextNode(); ) {
        const h = y.currentNode;
        Rr(h.textContent) && (this._textTemplates.set(h, h.textContent), h.textContent = Ee(h.textContent, _));
      }
    }
    this._itemIndices.set(m, _);
  }, l.prototype._populateRow = function(m, _) {
    if (_ == null) return;
    const f = m.querySelectorAll("input, textarea, select");
    if (typeof _ != "object") {
      for (let y = 0; y < f.length; y++) {
        const h = f[y];
        if (!(h.type === "hidden" || h.type === "button" || h.type === "submit" || h.type === "file")) {
          h.type === "checkbox" ? h.checked = Ie(_) : h.value = String(_);
          break;
        }
      }
      return;
    }
    for (let y = 0; y < f.length; y++) {
      const h = f[y];
      if (h.type === "button" || h.type === "submit" || h.type === "file") continue;
      const c = h.getAttribute("data-ashlar-fill-as");
      let p = null;
      if (c && c in _)
        p = c;
      else if (h.name && h.name in _)
        p = h.name;
      else if (h.name) {
        const T = $s(h.name);
        T && T in _ && (p = T);
      }
      if (p === null) continue;
      const E = _[p];
      if (h.type === "checkbox")
        Array.isArray(E) ? h.checked = E.indexOf(h.value) !== -1 : h.checked = Ie(E);
      else if (h.type === "radio")
        h.checked = h.value === String(E);
      else if (h.type === "select-multiple" && Array.isArray(E))
        for (let T = 0; T < h.options.length; T++)
          h.options[T].selected = E.indexOf(h.options[T].value) !== -1;
      else
        h.value = E == null ? "" : String(E), h.tagName === "SELECT" && E != null && h.setAttribute("data-ashlar-value", String(E));
    }
    at(m, _);
  }, l.prototype._reindexItems = function() {
    const m = this._getItems();
    for (let _ = 0; _ < m.length; _++) {
      const f = m[_], y = this._itemIndices.has(f) ? this._itemIndices.get(f) : _, h = Array.from(f.querySelectorAll("*"));
      h.unshift(f);
      for (let c = 0; c < h.length; c++) {
        const p = h[c], E = this._attrTemplates.get(p);
        if (E)
          E.forEach(function(T, L) {
            p.setAttribute(L, Ee(T, _));
          });
        else if (y !== _) {
          const T = p.getAttribute("name");
          T && T.indexOf("[" + y + "]") !== -1 && p.setAttribute("name", Qs(T, y, _));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const c = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        for (; c.nextNode(); ) {
          const p = c.currentNode, E = this._textTemplates.get(p);
          E !== void 0 && (p.textContent = Ee(E, _));
        }
      }
      this._itemIndices.set(f, _);
    }
    this._nextIndex = m.length, q(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: m.length
    });
  }, l.prototype._getAddTriggers = function() {
    const m = [], _ = this.dom.querySelectorAll("[" + o + "]");
    for (let f = 0; f < _.length; f++)
      this._ownsElement(_[f]) && m.push(_[f]);
    if (this.dom.id) {
      const f = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, y = document.querySelectorAll("[" + u + '="' + f + '"]');
      for (let h = 0; h < y.length; h++)
        m.push(y[h]);
    }
    return m;
  }, l.prototype._snapshotTrigger = function(m) {
    this._triggerSnapshots.has(m) || this._triggerSnapshots.set(m, {
      disabled: m.disabled,
      ariaDisabled: m.getAttribute("aria-disabled")
    });
  }, l.prototype._restoreTrigger = function(m) {
    const _ = this._triggerSnapshots.get(m);
    _ && (m.disabled = _.disabled, _.ariaDisabled !== null ? m.setAttribute("aria-disabled", _.ariaDisabled) : m.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(m));
  }, l.prototype._syncControls = function() {
    const m = this._getBounds(), _ = this._getItems(), f = _.length, y = Ir(f, m.max), h = qr(f, m.min), c = this._getAddTriggers();
    for (let p = 0; p < c.length; p++) {
      const E = c[p];
      this._snapshotTrigger(E), E.disabled = !y, y ? E.removeAttribute("aria-disabled") : E.setAttribute("aria-disabled", "true");
    }
    for (let p = 0; p < _.length; p++) {
      const E = _[p].querySelectorAll("[" + i + "]");
      for (let T = 0; T < E.length; T++) {
        const L = E[T];
        this._ownsElement(L) && (this._snapshotTrigger(L), L.disabled = !h, h ? L.removeAttribute("aria-disabled") : L.setAttribute("aria-disabled", "true"));
      }
    }
  }, l.prototype._ensureMin = function() {
    const m = this._getBounds();
    let _ = m.min;
    for (; this._getItems().length < m.min && _-- > 0 && this.add(null, { focus: !1, _silent: !0, _skipSync: !0 }); )
      ;
  }, l.prototype._handleFill = function(m) {
    if (m == null) {
      this.clear({ force: !0, _silent: !0, _skipSync: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const _ = this.templateName;
    if (!_ || !(_ in m)) return;
    const f = Gs(m[_]);
    if (f === null) return;
    this.clear({ force: !0, _silent: !0, _skipSync: !0 }), this._nextIndex = 0;
    const y = this._getBounds(), h = Math.min(f.length, y.max);
    for (let c = 0; c < h; c++)
      this.add(f[c], { focus: !1, _skipSync: !0 });
    this._ensureMin(), this._syncControls();
  }, l.prototype._focusFirstControl = function(m) {
    if (!m) return;
    const _ = m.querySelector(r);
    _ && typeof _.focus == "function" && _.focus();
  }, l.prototype._focusAfterRemove = function(m) {
    const _ = this._getItems();
    if (_.length > 0) {
      const y = _[Math.min(m, _.length - 1)], h = y.querySelector(r) || y.querySelector("[" + i + "]:not(:disabled)");
      if (h && typeof h.focus == "function") {
        h.focus();
        return;
      }
    }
    const f = this._getAddTriggers();
    for (let y = 0; y < f.length; y++)
      if (!f[y].disabled && typeof f[y].focus == "function") {
        f[y].focus();
        return;
      }
  }, l.prototype.add = function(m, _) {
    if (this._destroyed) return null;
    const f = _ || {}, y = this._getBounds(), h = this._getItems().length;
    if (!Ir(h, y.max))
      return q(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: y.max,
        count: h
      }), null;
    const c = this.reindex ? h : this._nextIndex;
    if (!f._silent && $(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: c,
      count: h
    }).defaultPrevented)
      return null;
    const p = this._cloneRow();
    if (!p) return null;
    const E = p.firstElementChild;
    return E ? (E.hasAttribute(a) || E.setAttribute(a, ""), this._applyTokens(E, c), this._populateRow(E, m), this.listEl.appendChild(E), this._nextIndex = Math.max(this._nextIndex + 1, c + 1), f._skipSync || this._syncControls(), f.focus && this._focusFirstControl(E), f._silent || q(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: E,
      index: c,
      count: this._getItems().length
    }), E) : null;
  }, l.prototype.remove = function(m, _) {
    if (this._destroyed) return !1;
    const f = _ || {}, y = this._getBounds(), h = this._getItems();
    let c = null, p = -1;
    if (typeof m == "number" ? (p = m, c = h[p] || null) : (c = m, p = h.indexOf(c)), !c || p === -1) return !1;
    if (!f.force && !qr(h.length, y.min))
      return q(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: y.min,
        count: h.length
      }), !1;
    const E = this._itemIndices.has(c) ? this._itemIndices.get(c) : p;
    if (!f._silent && $(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: c,
      index: E,
      count: h.length
    }).defaultPrevented)
      return !1;
    const T = !!(document.activeElement && c.contains(document.activeElement));
    return c.parentNode && c.parentNode.removeChild(c), this.reindex && !f._skipReindex && this._reindexItems(), f._skipSync || this._syncControls(), f.focusNeighbor && T && this._focusAfterRemove(p), f._silent || q(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: c,
      index: E,
      count: this._getItems().length
    }), !0;
  }, l.prototype.clear = function(m) {
    if (this._destroyed) return;
    const _ = m || {}, f = this._getItems();
    for (let y = f.length - 1; y >= 0 && this.remove(f[y], {
      force: !!_.force,
      _silent: !!_._silent,
      _skipReindex: !0,
      _skipSync: !!_._skipSync
    }); y--)
      ;
    this.reindex && !_._silent && this._reindexItems(), _._skipSync || this._syncControls();
  }, l.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const m of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(m);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function g(m) {
    const _ = m[e];
    _ && (_._ensureMin(), _._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(m) {
    if (Ot(m)) return;
    const _ = m.target.closest("[" + u + "]");
    if (!_ || _.disabled) return;
    const f = _.getAttribute(u);
    if (!f) return;
    const y = document.getElementById(f);
    y && (m.preventDefault(), q(y, "ashlar-repeater:request-add", { focus: !0 }));
  }), j(t, e, l, "ashlar-repeater", {
    attributes: d
  });
})();
function Xs(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Ys(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Js(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function Dr(t, e = {}) {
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
function dn(t, e = {}, n = "") {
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
function Zs(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), o = (n || "").toLowerCase().trim(), u = [];
  for (const [i, d] of Object.entries(t)) {
    const s = i.toLowerCase().trim();
    !a.has(i) && !a.has(s) && (!o || s !== o) && u.push([i, d]);
  }
  return u;
}
function to(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let o = t;
    for (let d = 0; d < a.length; d++) {
      if (o == null || typeof o != "object") {
        o = void 0;
        break;
      }
      o = o[a[d]];
    }
    if (o && typeof o == "object" && o[e] !== void 0 && o[e] !== null)
      return String(o[e]);
    const u = `${n}[${e}]`;
    if (t[u] !== void 0 && t[u] !== null)
      return String(t[u]);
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
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: Wn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = J(n);
  function o(u) {
    this.dom = u, Y(this, u, a), this.dict = Hn(u, "data-ashlar-translations-dict"), this.locale = Z(u), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = u.querySelector("[data-ashlar-translations-active]"), this.menuEl = u.querySelector("[data-ashlar-translations-menu]") || u.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = Dr(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(d) {
      if (Ot(d)) return;
      const s = d.target.closest("button[data-ashlar-translations-lang]");
      if (!s || !i.menuEl.contains(s)) return;
      d.preventDefault(), d.stopPropagation();
      const r = s.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(d) {
      if (Ot(d)) return;
      const s = d.target.closest("button");
      if (!s || !i.badgesEl.contains(s)) return;
      const r = s.closest("[data-ashlar-translations-lang]"), l = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      l && (d.preventDefault(), d.stopPropagation(), i.removeLanguage(l));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(d) {
      d.detail && d.detail.lang && i.addLanguage(d.detail.lang, d.detail.values);
    }, this._onRequestRemove = function(d) {
      d.detail && d.detail.lang && i.removeLanguage(d.detail.lang);
    }, u.addEventListener("ashlar-translations:request-add", this._onRequestAdd), u.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(d) {
      if (d.target !== i.dom || (i._clearLanguages(), !d.detail)) return;
      const s = Dr(d.detail.trans);
      for (const r of Object.keys(s))
        i.addLanguage(r, s[r]);
    }, u.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  o.prototype._applyDefaultLangToWrapper = function(u) {
    if (!this.defaultLang || !u) return;
    const i = u.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const d of i)
      d.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(d);
  }, o.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const u = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of u)
      this._applyDefaultLangToWrapper(i);
  }, o.prototype._cloneForWrapper = function(u, i, d) {
    if (!u || !i || u.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const s = u.getAttribute("data-ashlar-translatable"), r = u.getAttribute("data-ashlar-translations-prefix") || "", l = u.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || u.querySelector("input, textarea, select");
    if (!l) return;
    const g = dn(i, this.locales, this.locale), m = this.dict && this.dict.placeholder || this.placeholderLabel, _ = Ys(m, g), f = l.cloneNode(l.tagName === "SELECT");
    f.name = Xs(s, i, r), f.value = d ? to(d, s, r) : "", f.removeAttribute("id"), "placeholder" in f && (f.placeholder = _), f.setAttribute("aria-label", _), f.setAttribute("data-ashlar-translatable-lang", i);
    const y = u.querySelectorAll("[data-ashlar-translatable-lang]"), h = y.length > 0 ? y[y.length - 1] : l;
    h.parentNode.insertBefore(f, h.nextSibling), this._clonedFields.add(f);
  }, o.prototype._syncWrapper = function(u) {
    if (u) {
      this._applyDefaultLangToWrapper(u);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(u, i, null);
    }
  }, o.prototype._onSubtreeChange = function(u) {
    if (!(!u || !u.addedNodes || !u.addedNodes.length))
      for (let i = 0; i < u.addedNodes.length; i++) {
        const d = u.addedNodes[i];
        if (d.nodeType === 1 && (d.matches && d.matches("[data-ashlar-translatable]") && this._syncWrapper(d), d.querySelectorAll)) {
          const s = d.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < s.length; r++)
            this._syncWrapper(s[r]);
        }
      }
  }, o.prototype._detectExisting = function() {
    const u = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of u) {
      const d = i.getAttribute("data-ashlar-translatable-lang");
      d && d !== this.defaultLang && this.activeLanguages.add(d);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, o.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const u = Zs(this.locales, this.activeLanguages, this.defaultLang);
    for (let d = 0; d < u.length; d++) {
      const [s, r] = u[d], l = it(this.dom, "ashlar-translations-menu-item") || qe("ashlar-translations-menu-item", "ashlar-translations");
      if (!l) return;
      const g = l.querySelector("[data-ashlar-translations-lang]");
      g && (g.setAttribute("data-ashlar-translations-lang", s), g.textContent = r, this.menuEl.appendChild(l));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = u.length === 0);
  }, o.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const u = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(d) {
      const s = it(u.dom, "ashlar-translations-badge") || qe("ashlar-translations-badge", "ashlar-translations");
      if (!s) return;
      const r = s.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", d);
      const l = dn(d, u.locales, u.locale), g = r.querySelector("span");
      g && (g.textContent = l);
      const m = r.querySelector("button");
      m && m.setAttribute("aria-label", Js(i, l)), u.badgesEl.appendChild(s);
    });
  }, o.prototype._removeLanguageFields = function(u) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + u + '"]');
    for (const d of i)
      this._clonedFields.delete(d), d.parentNode.removeChild(d);
    this.activeLanguages.delete(u);
  }, o.prototype._clearLanguages = function() {
    for (const u of Array.from(this.activeLanguages))
      this._removeLanguageFields(u);
    this._updateDropdown(), this._updateBadges();
  }, o.prototype.addLanguage = function(u, i) {
    if (!u || u === this.defaultLang || this.activeLanguages.has(u)) return;
    const d = dn(u, this.locales, this.locale);
    if ($(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: u,
      langName: d
    }).defaultPrevented) return;
    this.activeLanguages.add(u), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const l of r)
      this._cloneForWrapper(l, u, i);
    this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: u,
      langName: d
    });
  }, o.prototype.sync = function() {
    const u = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of u)
      this._syncWrapper(i);
  }, o.prototype.removeLanguage = function(u) {
    !u || u === this.defaultLang || !this.activeLanguages.has(u) || $(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: u
    }).defaultPrevented || (this._removeLanguageFields(u), this._updateDropdown(), this._updateBadges(), q(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: u
    }));
  }, o.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, o.prototype.hasLanguage = function(u) {
    return this.activeLanguages.has(u);
  }, o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const u = this.dom.querySelector("[data-ashlar-translations-add]");
    u && this._triggerHiddenSnapshots.has(u) && (u.hidden = this._triggerHiddenSnapshots.get(u), this._triggerHiddenSnapshots.delete(u)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, j(t, e, o, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(u, i) {
      u[e] && u[e]._onSubtreeChange(i);
    }
  });
})();
const eo = "ashlar-autosave:", no = 1e3;
function ro(t, e) {
  return e ? eo + (t || "") + ":" + e : null;
}
function ao(t, e = no) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", o = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const u = {
    "data-ashlar-autosave": { type: "string", description: "Form autosave storage key identifier" },
    "data-ashlar-autosave-debounce-input": { type: "integer", fallback: 500, min: 0, description: "Debounce delay in milliseconds before saving on input events" },
    "data-ashlar-autosave-clear": { type: "marker", description: "Designates a button that clears saved form data from localStorage" },
    "data-ashlar-autosave-exclude": { type: "marker", description: "Excludes form control from autosave serialization" }
  };
  function i(s) {
    const r = s.tagName;
    return r === "INPUT" || r === "TEXTAREA" || r === "SELECT";
  }
  function d(s) {
    const l = s.getAttribute(t) || s.id, g = ro(window.location.pathname, l);
    if (!g) {
      K("ashlar-autosave: form needs an id or data-ashlar-autosave value", s);
      return;
    }
    this.dom = s, this.key = g;
    let m = null;
    function _() {
      const c = Pn(s, { exclude: o });
      try {
        localStorage.setItem(g, JSON.stringify(c));
      } catch {
        return;
      }
      q(s, "ashlar-autosave:saved", { target: s, data: c });
    }
    function f() {
      let c;
      try {
        c = localStorage.getItem(g);
      } catch {
        return;
      }
      if (!c) return;
      let p;
      try {
        p = JSON.parse(c);
      } catch {
        return;
      }
      if ($(s, "ashlar-autosave:before-restore", { target: s, data: p }).defaultPrevented) return;
      const T = Fn(s, p);
      for (let L = 0; L < T.length; L++)
        T[L].dispatchEvent(new Event("input", { bubbles: !0 })), T[L].dispatchEvent(new Event("change", { bubbles: !0 }));
      q(s, "ashlar-autosave:restored", { target: s, data: p });
    }
    function y() {
      try {
        localStorage.removeItem(g);
      } catch {
        return;
      }
      q(s, "ashlar-autosave:cleared", { target: s });
    }
    this._onFocusout = function(c) {
      const p = c.target;
      i(p) && p.name && !p.matches(o) && _();
    }, this._onChange = function(c) {
      const p = c.target;
      i(p) && p.name && !p.matches(o) && _();
    }, this._onSubmit = function() {
      y();
    }, this._onReset = function() {
      y();
    }, this._onClearClick = function(c) {
      c.target.closest("[" + n + "]") && y();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const h = ao(s.getAttribute(a));
    return h > 0 && (this._onInput = function(c) {
      const p = c.target;
      !i(p) || !p.name || p.matches(o) || (m !== null && clearTimeout(m), m = setTimeout(_, h));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return m;
    }, f(), this;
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
  }, j(t, e, d, "ashlar-autosave", {
    attributes: u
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
  }, u = /^(?:https?:|mailto:|\/|#)/i;
  function i(A) {
    return u.test(String(A ?? "").replace(/[\u0000-\u0020\u007f]/g, ""));
  }
  const d = {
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
  function g(A) {
    return !!(d[A] || s[A] || r[A] || A === "link");
  }
  function m(A) {
    if (A[e]) return A[e];
    A[e] = this, this.dom = A;
    const v = this;
    if (this._textarea = A.querySelector("textarea"), !this._textarea)
      return K("[ashlar-editor] No <textarea> found inside", A), this;
    const w = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), w && this._surface.setAttribute("data-ashlar-placeholder", w);
    const b = this._textarea.id;
    if (b) {
      const R = A.querySelector('label[for="' + b + '"]');
      R && (R.id || (R.id = b + "-label"), this._surface.setAttribute("aria-labelledby", R.id));
    }
    this._surface.id = b ? b + "-surface" : "ashlar-editor-surface-" + ++l;
    const S = this._textarea.value.trim();
    S && this._setSurfaceHTML(S) && this._syncToTextarea();
    const C = A.querySelector('[role="toolbar"]');
    if (C && C.nextSibling ? A.insertBefore(this._surface, C.nextSibling) : A.appendChild(this._surface), C) {
      C.setAttribute("aria-controls", this._surface.id);
      const R = C.querySelectorAll("[data-ashlar-editor-action]");
      for (let k = 0; k < R.length; k++) {
        const I = R[k].getAttribute("data-ashlar-editor-action");
        g(I) && R[k].setAttribute("aria-pressed", "false");
      }
    }
    return this._onInput = function() {
      v._syncToTextarea(), q(v.dom, "ashlar-editor:changed", {
        html: v._textarea.value,
        target: v.dom
      });
    }, this._onMousedownToolbar = function(R) {
      R.target.closest("[data-ashlar-editor-action]") && R.preventDefault();
    }, this._onClickToolbar = function(R) {
      const k = R.target.closest("[data-ashlar-editor-action]");
      if (!k) return;
      const I = k.getAttribute("data-ashlar-editor-action");
      v._execAction(I);
    }, this._onPaste = function(R) {
      R.preventDefault();
      const k = y(R.clipboardData);
      k && v._execEditCommand("insertHTML", k);
    }, this._onDragOver = function(R) {
      const k = R.dataTransfer;
      !k || !k.types.includes("text/html") && !k.types.includes("text/plain") || (R.preventDefault(), k.dropEffect = "copy");
    }, this._onDrop = function(R) {
      h(v, R);
    }, this._onKeydown = function(R) {
      T(v, R);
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
      const R = v._surface.innerHTML;
      v._setSurfaceHTML(v._textarea.value) && v._syncToTextarea(), v._surface.innerHTML !== R && q(v.dom, "ashlar-editor:changed", {
        html: v._surface.innerHTML,
        target: v.dom
      });
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("dragover", this._onDragOver), this._surface.addEventListener("drop", this._onDrop), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), C && (C.addEventListener("mousedown", this._onMousedownToolbar), C.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(R) {
      const k = R.detail && R.detail.html;
      k !== void 0 && (v._setSurfaceHTML(k), v._syncToTextarea(), q(v.dom, "ashlar-editor:changed", {
        html: v._textarea.value,
        target: v.dom
      }));
    }, A.addEventListener("ashlar-editor:set-content", this._onSetContent), this._formReset = he(this._textarea, function() {
      v._setSurfaceHTML(v._textarea.value) && v._syncToTextarea(), q(A, "ashlar-editor:changed", {
        html: v._surface.innerHTML,
        target: A
      });
    }), this;
  }
  m.prototype._setSurfaceHTML = function(A) {
    const v = [], w = { mutated: !1 }, b = p(A == null ? "" : String(A), v, w);
    return this._surface.innerHTML !== b && (this._surface.innerHTML = b), v.length && wt(this.dom) && K("[ashlar-editor] Sanitizer removed: " + v.join(", "), this.dom), v.length > 0 || w.mutated;
  }, m.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, m.prototype._execEditCommand = function(A, v = null) {
    const w = this._surface, b = w.innerHTML;
    let S = !1;
    const C = () => {
      S = !0;
    };
    w.addEventListener("input", C, !0);
    try {
      document.execCommand(A, !1, v);
    } finally {
      w.removeEventListener("input", C, !0);
    }
    !S && w.innerHTML !== b && this._onInput();
  }, m.prototype._execAction = function(A) {
    if (!(!A || $(this.dom, "ashlar-editor:before-change", {
      action: A,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), d[A])
        this._execEditCommand(d[A]);
      else if (s[A]) {
        const w = s[A], b = _(this._surface);
        b && b.toLowerCase() === w ? this._execEditCommand("formatBlock", "<p>") : this._execEditCommand("formatBlock", "<" + w + ">");
      } else r[A] ? this._execEditCommand(r[A]) : A === "link" ? L(this) : A === "unlink" ? this._execEditCommand("unlink") : A === "clear" && (this._execEditCommand("removeFormat"), this._execEditCommand("formatBlock", "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, m.prototype._updateActiveStates = function() {
    const A = this.dom.querySelector('[role="toolbar"]');
    if (!A) return;
    const v = window.getSelection();
    if (!v || v.rangeCount === 0) return;
    const w = v.anchorNode;
    if (!w || !this._surface.contains(w)) return;
    const b = A.querySelectorAll("[data-ashlar-editor-action]");
    for (let S = 0; S < b.length; S++) {
      const C = b[S], R = C.getAttribute("data-ashlar-editor-action");
      let k = !1;
      if (d[R])
        try {
          k = document.queryCommandState(d[R]);
        } catch {
        }
      else if (s[R]) {
        const I = _(this._surface);
        k = I && I.toLowerCase() === s[R];
      } else if (r[R])
        try {
          k = document.queryCommandState(r[R]);
        } catch {
        }
      else R === "link" && (k = !!f(v.anchorNode, "A", this._surface));
      if (g(R)) {
        const I = String(k);
        C.getAttribute("aria-pressed") !== I && C.setAttribute("aria-pressed", I);
      }
      k ? C.classList.contains("ashlar-editor-active") || C.classList.add("ashlar-editor-active") : C.classList.contains("ashlar-editor-active") && C.classList.remove("ashlar-editor-active");
    }
  }, m.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, m.prototype.setHTML = function(A) {
    this._surface && (this._setSurfaceHTML(A), this._syncToTextarea(), q(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, m.prototype.destroy = function() {
    if (this.dom[e] !== this) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("dragover", this._onDragOver), this._surface.removeEventListener("drop", this._onDrop), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const A = this.dom.querySelector('[role="toolbar"]');
    if (A && (A.removeEventListener("mousedown", this._onMousedownToolbar), A.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent), this._formReset && this._formReset.dispose(), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const v = this.dom.querySelector(".ashlar-editor__link-popover");
      v && v.remove();
    }
    delete this.dom[e];
  };
  function _(A) {
    const v = window.getSelection();
    if (!v || v.rangeCount === 0) return null;
    let w = v.anchorNode;
    if (!w) return null;
    for (; w && w !== A; ) {
      if (w.nodeType === 1) {
        const b = w.tagName;
        if (b === "H2" || b === "H3" || b === "H4" || b === "BLOCKQUOTE" || b === "PRE" || b === "P")
          return b;
      }
      w = w.parentNode;
    }
    return null;
  }
  function f(A, v, w) {
    for (; A && A !== w; ) {
      if (A.nodeType === 1 && A.tagName === v)
        return A;
      A = A.parentNode;
    }
    return null;
  }
  function y(A) {
    if (!A) return "";
    const v = A.getData("text/html");
    if (v) return p(v);
    const w = A.getData("text/plain");
    if (!w) return "";
    const b = w.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    return p("<p>" + b + "</p>");
  }
  function h(A, v) {
    var k, I;
    if (v.defaultPrevented) return;
    v.preventDefault();
    const w = y(v.dataTransfer);
    if (!w) return;
    const b = A._surface, S = (k = document.caretPositionFromPoint) == null ? void 0 : k.call(document, v.clientX, v.clientY);
    let C = document.createRange();
    S ? C.setStart(S.offsetNode, S.offset) : C = ((I = document.caretRangeFromPoint) == null ? void 0 : I.call(document, v.clientX, v.clientY)) || C, b.contains(C.startContainer) || (C.selectNodeContents(b), C.collapse(!1)), b.focus({ preventScroll: !0 });
    const R = document.getSelection();
    R.removeAllRanges(), R.addRange(C), A._execEditCommand("insertHTML", w);
  }
  function c(A, v) {
    A && A.indexOf(v) === -1 && A.push(v);
  }
  function p(A, v, w) {
    const b = document.createElement("template");
    return b.innerHTML = A, E(b.content, v, w), b.innerHTML;
  }
  function E(A, v, w) {
    const b = Array.from(A.childNodes);
    for (let S = 0; S < b.length; S++) {
      const C = b[S];
      if (C.nodeType === 3) continue;
      if (C.nodeType !== 1) {
        w && (w.mutated = !0), A.removeChild(C);
        continue;
      }
      const R = C.tagName, k = R.toLowerCase();
      if (C.namespaceURI !== "http://www.w3.org/1999/xhtml" || o[R]) {
        c(v, k), w && (w.mutated = !0), A.removeChild(C);
        continue;
      }
      if (a[R]) {
        const I = Array.from(C.attributes);
        for (let x = 0; x < I.length; x++) {
          const O = I[x].name;
          if (R === "A" && O === "href") {
            const M = C.getAttribute("href") || "";
            if (!i(M))
              c(v, "a[href]"), w && (w.mutated = !0), C.removeAttribute("href");
            else {
              const N = M.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
              N !== M && (C.setAttribute("href", N), w && (w.mutated = !0));
            }
          } else {
            if (R === "A" && O === "rel" && C.getAttribute("rel") === "noopener noreferrer")
              continue;
            c(v, k + "[" + O + "]"), w && (w.mutated = !0), C.removeAttribute(O);
          }
        }
        R === "A" && C.getAttribute("rel") !== "noopener noreferrer" && (C.setAttribute("rel", "noopener noreferrer"), w && (w.mutated = !0)), E(C, v, w);
      } else {
        for (E(C, v, w), c(v, k), w && (w.mutated = !0); C.firstChild; )
          A.insertBefore(C.firstChild, C);
        A.removeChild(C);
      }
    }
  }
  function T(A, v) {
    if (!(v.ctrlKey || v.metaKey)) return;
    let w = null;
    switch (v.key.toLowerCase()) {
      case "b":
        w = "bold";
        break;
      case "i":
        w = "italic";
        break;
      case "u":
        w = "underline";
        break;
      case "k":
        w = "link";
        break;
    }
    w && (v.preventDefault(), A._execAction(w));
  }
  function L(A) {
    const v = window.getSelection();
    if (!v || v.rangeCount === 0) return;
    const w = f(v.anchorNode, "A", A._surface), b = v.getRangeAt(0).cloneRange();
    A._closeLinkPopover && A._closeLinkPopover();
    const S = it(A.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!S) return;
    const C = S.firstElementChild;
    if (!C) return;
    const R = C.querySelector('input[type="url"]'), k = C.querySelector('[data-ashlar-editor-action="confirm-link"]'), I = C.querySelector('[data-ashlar-editor-action="cancel-link"]');
    w && (R.value = w.getAttribute("href") || "");
    const x = A.dom.querySelector('[role="toolbar"]');
    x ? x.after(C) : A.dom.insertBefore(C, A._surface), R.focus();
    function O() {
      const W = window.getSelection();
      W.removeAllRanges(), W.addRange(b);
    }
    function M() {
      document.removeEventListener("mousedown", H), A._closeLinkPopover = null, C.remove();
    }
    function N() {
      const W = R.value.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
      if (M(), O(), A._surface.focus(), !(W && !i(W)))
        if (W)
          if (w)
            w.setAttribute("href", W), w.setAttribute("rel", "noopener noreferrer"), A._syncToTextarea(), q(A.dom, "ashlar-editor:changed", {
              html: A._textarea.value,
              target: A.dom
            });
          else {
            A._execEditCommand("createLink", W);
            const G = window.getSelection();
            if (G && G.anchorNode) {
              const st = f(G.anchorNode, "A", A._surface);
              st && (st.setAttribute("rel", "noopener noreferrer"), A._syncToTextarea());
            }
          }
        else w && A._execEditCommand("unlink");
    }
    function B() {
      M(), O(), A._surface.focus();
    }
    function U() {
      M();
    }
    function H(W) {
      const G = A.dom.contains(W.target) && W.target.closest('[data-ashlar-editor-action="link"]');
      !C.contains(W.target) && !G && U();
    }
    A._closeLinkPopover = M, k.addEventListener("click", N), I.addEventListener("click", B), R.addEventListener("keydown", function(W) {
      W.key === "Enter" ? (W.preventDefault(), N()) : W.key === "Escape" && (W.preventDefault(), B());
    }), document.addEventListener("mousedown", H);
  }
  j(t, e, m, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(a) {
    const o = {}, u = a.dataset;
    for (const i in u) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const d = i.slice(10);
      d && (o[d.charAt(0).toLowerCase() + d.slice(1)] = u[i]);
    }
    return o;
  }
  function n(a, o) {
    const u = window.CSS && CSS.escape ? CSS.escape(o) : o, i = document.querySelectorAll('[data-ashlar-fill-id="' + u + '"]');
    if (i.length === 0) return null;
    for (let d = 0; d < i.length; d++) {
      const s = i[d].getAttribute("data-ashlar-fill-form");
      if (s) {
        const r = document.getElementById(s);
        if (r && a.contains(r)) return i[d];
      }
    }
    return i[0];
  }
  document.addEventListener("click", function(a) {
    if (a.ctrlKey || a.metaKey || a.button === 1) return;
    const o = a.target.closest("[data-ashlar-fill-form]");
    if (!o) return;
    const u = o.getAttribute("data-ashlar-fill-form"), i = document.getElementById(u);
    if (!i) return;
    const d = e(o), s = Object.keys(d).length > 0;
    window.Ashlar.ashlarFill(i, s ? d : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const o = a.detail;
    if (!o) return;
    const u = a.target, i = o.id;
    if (i == null) {
      window.Ashlar.ashlarFill(u, null);
      return;
    }
    const d = n(u, i);
    if (!d) return;
    const s = e(d);
    window.Ashlar.ashlarFill(u, s);
  });
})();
function io(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: Q, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = J(n), o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function u(i) {
    if (i[e]) return i[e];
    if (i[e] = this, this.dom = i, this.form = null, this.source = null, i.tagName !== "INPUT")
      return K("[ashlar-slug] Can only be applied to <input>, got:", i.tagName), this;
    const d = i.form;
    if (!d)
      return K("[ashlar-slug] Slug input is not inside a <form>:", i), this;
    Y(this, i, a);
    const s = d.elements[this.sourceName];
    if (!s)
      return K('[ashlar-slug] Source field "' + this.sourceName + '" not found in form:', i), this;
    if (typeof s.addEventListener != "function")
      return K('[ashlar-slug] Source field "' + this.sourceName + '" is a RadioNodeList (same-name group) — single source field required:', i), this;
    const r = this;
    return this.form = d, this.source = s, this._pristine = i.value === "", this._mirroring = !1, this._formReset = he(i, function() {
      r._pristine = i.value === "";
    }), oe(i, o, {
      get: function() {
        return o.get.call(i);
      },
      set: function(l) {
        r._formReset.cancel(), o.set.call(i, l), r._mirroring || (r._pristine = l === "" || l === null || l === void 0);
      }
    }), this._onSource = function() {
      r._pristine && r._mirror();
    }, this._onSlug = function() {
      r._mirroring || (r._pristine = i.value === "");
    }, s.addEventListener("input", this._onSource), i.addEventListener("input", this._onSlug), this._pristine && s.value.trim() !== "" && this._mirror(), this;
  }
  u.prototype._mirror = function() {
    this._mirroring = !0;
    try {
      this.dom.value = io(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    } finally {
      this._mirroring = !1;
    }
  }, u.prototype.destroy = function() {
    this.dom[e] === this && (this.source && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._formReset.dispose(), delete this.dom.value), this.form = null, this.source = null, delete this.dom[e]);
  }, j(t, e, u, "ashlar-slug", {
    attributes: n
  });
})();
function so(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), o = Math.floor((a - n) / 1e3), u = Math.abs(o);
  return u < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : u < 60 ? { value: o, unit: "second", isOlderThanMonth: !1 } : u < 3600 ? { value: Math.round(o / 60), unit: "minute", isOlderThanMonth: !1 } : u < 86400 ? { value: Math.round(o / 3600), unit: "hour", isOlderThanMonth: !1 } : u < 604800 ? { value: Math.round(o / 86400), unit: "day", isOlderThanMonth: !1 } : u < 2592e3 ? { value: Math.round(o / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(o / 2592e3), unit: "month", isOlderThanMonth: !0 };
}
function Se(t, e, n = /* @__PURE__ */ new Date()) {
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
  function u(S) {
    return S.getAttribute("data-ashlar-time-locale") || Z(S);
  }
  function i(S, C) {
    const R = (S || "") + "|" + JSON.stringify(C);
    if (!a[R]) {
      const k = new Intl.DateTimeFormat(S, C);
      a[R] = { fmt: k, language: k.resolvedOptions().locale.toLowerCase().split("-")[0] };
    }
    return a[R];
  }
  function d(S) {
    const C = S || "";
    return o[C] || (o[C] = new Intl.RelativeTimeFormat(S, { numeric: "auto", style: "narrow" })), o[C];
  }
  const s = /* @__PURE__ */ new Set();
  let r = null;
  function l() {
    r || (r = setInterval(m, 6e4));
  }
  function g() {
    r && (clearInterval(r), r = null);
  }
  function m() {
    for (const S of s) {
      if (!document.body.contains(S.dom)) {
        s.delete(S);
        continue;
      }
      p(S);
    }
    s.size === 0 && g();
  }
  function _(S, C) {
    const R = xt(C), k = (C || "").toLowerCase().split("-")[0], { fmt: I, language: x } = i(C, Se("full", S));
    if (R && x !== k && R.monthsLong) {
      const O = R.monthsLong[S.getMonth()], M = S.getDate(), N = S.getFullYear(), B = String(S.getHours()).padStart(2, "0"), U = String(S.getMinutes()).padStart(2, "0");
      return `${M} ${O} ${N}, ${B}:${U}`;
    }
    return I.format(S);
  }
  function f(S, C) {
    const R = Se("short", S), k = xt(C), I = (C || "").toLowerCase().split("-")[0], { fmt: x, language: O } = i(C, R);
    if (k && O !== I && k.monthsShort) {
      const M = k.monthsShort[S.getMonth()], N = S.getDate(), B = R.year ? " " + S.getFullYear() : "";
      return `${N} ${M}${B}`;
    }
    return x.format(S);
  }
  function y(S, C) {
    return i(C, Se("date", S)).fmt.format(S);
  }
  function h(S, C) {
    return i(C, Se("time", S)).fmt.format(S);
  }
  function c(S, C) {
    const R = so(S);
    return R.isOlderThanMonth ? f(S, C) : d(C).format(R.value, R.unit);
  }
  function p(S) {
    const C = S.dom.getAttribute("datetime");
    if (!C) return;
    const R = et(C);
    if (!R) return;
    const k = S.dom.getAttribute(t) || "short", I = u(S.dom);
    let x;
    switch (k) {
      case "relative":
        x = c(R, I);
        break;
      case "full":
        x = _(R, I);
        break;
      case "date":
        x = y(R, I);
        break;
      case "time":
        x = h(R, I);
        break;
      default:
        x = f(R, I);
        break;
    }
    S._formattedText = x, S.dom.textContent !== x && (S.dom.textContent = x), k !== "full" && (S.dom.title = _(R, I));
  }
  const E = /* @__PURE__ */ new Set();
  let T = !1;
  function L() {
    Yt(), !T && (T = !0, document.addEventListener("ashlar-core:locale-change", function() {
      E.forEach(function(S) {
        p(S);
      });
    }));
  }
  function A(S) {
    return this.dom = S, E.add(this), L(), p(this), S.getAttribute(t) === "relative" && (s.add(this), l()), this;
  }
  A.prototype.render = function() {
    p(this);
  }, A.prototype.destroy = function() {
    E.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && g(), delete this.dom[e];
  };
  function v(S) {
    const C = S[e];
    if (!C) return;
    S.getAttribute(t) === "relative" ? (s.add(C), l()) : (s.delete(C), s.size === 0 && g()), p(C);
  }
  function w(S) {
    S.nodeType === 1 && S.hasAttribute && S.hasAttribute(t) && S[e] && p(S[e]);
  }
  function b(S) {
    const C = S[e];
    C && S.textContent !== C._formattedText && p(C);
  }
  j(t, e, A, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: v,
    onSubtreeChange: b,
    onInit: w
  });
})();
function oo(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: a, direction: o } = e, u = o === "desc", i = t.map((s) => s ? s[a] : void 0), d = Ge(i);
  return [...t].sort((s, r) => {
    const l = s ? s[a] : void 0, g = r ? r[a] : void 0, m = $e(l, g, d, n);
    return u ? -m : m;
  });
}
function un(t) {
  const e = typeof t == "number" ? t : typeof t == "string" && t.trim() !== "" ? Number(t) : NaN;
  return Number.isFinite(e) ? e : NaN;
}
function ni(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((o) => Array.isArray(e[o]) && e[o].length > 0);
  if (!n.length) return t;
  const a = n.map((o) => {
    const u = Qe(o);
    if (!u) return (d) => Xe(d[o], e[o]);
    const i = un(e[o][0]);
    return Number.isNaN(i) ? () => !1 : u.bound === "min" ? (d) => un(d[u.field]) >= i : (d) => un(d[u.field]) <= i;
  });
  return t.filter((o) => !!o && a.every((u) => u(o)));
}
function lo(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = Cn(e);
  return a.length ? t.filter((o) => o ? a.every(
    (u) => n.some((i) => {
      const d = o[i];
      return d != null && va(String(d), [u]);
    })
  ) : !1) : t;
}
function co(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((u) => u && u[e] != null ? parseFloat(u[e]) : NaN).filter((u) => Number.isFinite(u)), o = a.reduce((u, i) => u + i, 0);
  return n === "sum" ? o : n === "avg" && a.length ? o / a.length : 0;
}
function uo(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const o = t.length;
  let u = t;
  e.filters && (u = ni(u, e.filters)), e.search && (u = lo(u, e.search, n));
  const i = u.length;
  if (e.sort && (u = oo(u, e.sort, a)), e.offset || e.limit) {
    const d = e.offset || 0, s = e.limit || u.length;
    u = u.slice(d, d + s);
  }
  return { records: u, total: o, filtered: i };
}
function ho(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [o, u] of Object.entries(e))
      if (typeof u == "function")
        try {
          a[o] = u(n);
        } catch {
          a[o] = void 0;
        }
    return a;
  });
}
function fo(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const o of Object.keys(e || {})) {
    if (!t.includes(o)) return !0;
    const u = e[o] && e[o].indexes || [], i = n && n[o] || [];
    if (u.some((d) => !i.includes(d))) return !0;
  }
  return !1;
}
function Or(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function po(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const a = /* @__PURE__ */ new Map();
    for (const o of n) {
      const u = o == null ? void 0 : o.id;
      if (typeof u != "string" && typeof u != "number") return null;
      a.set(u, o);
    }
    return Array.from(a.values()).sort((o, u) => typeof o.id != typeof u.id ? typeof o.id == "number" ? -1 : 1 : o.id < u.id ? -1 : o.id > u.id ? 1 : 0);
  } catch {
    return null;
  }
}
const Lt = "ashlar_data_store";
function mo({ name: t = Lt, getIdb: e, getRequiredStores: n, metaStore: a, onBlocked: o, warn: u }) {
  const i = typeof t == "string" && t.trim() ? t.trim() : Lt;
  let d = null, s = null;
  function r(g) {
    const m = () => {
      d === g && (d = null, s = null);
    };
    g.onversionchange = () => {
      g.close(), m();
    }, g.onclose = m, d = g, s = null;
  }
  function l() {
    if (d) return Promise.resolve(d);
    if (s) return s;
    const g = e();
    if (!g)
      return u("[ashlar-data-store] IndexedDB is not available in this environment"), Promise.resolve(null);
    let m;
    try {
      m = g.open(i);
    } catch {
      return u("[ashlar-data-store] IndexedDB open failed"), Promise.resolve(null);
    }
    const _ = new Promise((f) => {
      const y = (p) => {
        s === _ && (s = null), u(p), f(null);
      }, h = n(), c = Object.keys(h);
      m.onerror = () => y("[ashlar-data-store] IndexedDB open failed"), m.onsuccess = (p) => {
        const E = p.target.result;
        try {
          const T = Array.from(E.objectStoreNames), L = c.filter((R) => T.includes(R));
          let A = {};
          if (L.length > 0) {
            const R = E.transaction(L, "readonly");
            for (const k of L)
              A[k] = Array.from(R.objectStore(k).indexNames);
          }
          if (!fo(T, h, A, a))
            return r(E), f(E);
          const w = E.version;
          E.close();
          const b = g.open(i, w + 1);
          let S = !1, C = null;
          b.onblocked = () => {
            u("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), o(), C || (C = setTimeout(() => {
              S || (S = !0, y("[ashlar-data-store] Database upgrade timed out while blocked"));
            }, 5e3));
          }, b.onerror = () => {
            S || (C && clearTimeout(C), S = !0, y("[ashlar-data-store] Database upgrade failed"));
          }, b.onupgradeneeded = (R) => {
            const k = R.target.result, I = R.target.transaction;
            k.objectStoreNames.contains(a) || k.createObjectStore(a, { keyPath: "key" });
            for (const x of c)
              if (k.objectStoreNames.contains(x)) {
                const O = I.objectStore(x);
                for (const M of h[x].indexes)
                  O.indexNames.contains(M) || O.createIndex(M, M, { unique: !1 });
              } else {
                const O = k.createObjectStore(x, { keyPath: "id" });
                for (const M of h[x].indexes)
                  O.createIndex(M, M, { unique: !1 });
              }
          }, b.onsuccess = (R) => {
            if (S) {
              R.target.result && R.target.result.close();
              return;
            }
            C && clearTimeout(C), S = !0;
            const k = R.target.result;
            r(k), f(k);
          };
        } catch {
          try {
            E && E.close();
          } catch {
          }
          y("[ashlar-data-store] Database upgrade failed");
        }
      };
    });
    return s = _, _;
  }
  return { get: l };
}
(function() {
  const t = "data-ashlar-data-store", e = "ashlarDataStore";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(D, P, F) {
    const V = D.getAttribute(P);
    if (V === "never" || V === "-1") return -1;
    const z = parseInt(V, 10);
    return isNaN(z) ? F : z;
  }
  const a = {
    "data-ashlar-data-store": { type: "marker", effect: Je, description: "Identifies the element as a data-store definition container" },
    "data-ashlar-data-store-db": { type: "string", fallback: Lt, effect: Je, description: "IndexedDB database name (namespace). All data-store elements on a page must use the same value." },
    "data-ashlar-data-store-indexes": { type: "list", effect: Je, description: "Comma-separated index field names for the IndexedDB store" },
    "data-ashlar-data-store-seed": { type: "string", description: "Selector or element ID of an external seed script block" },
    "data-ashlar-data-store-stale": { prop: "_staleThreshold", type: "integer", read: n, fallback: 300, description: "Cache staleness threshold in seconds, or -1/never" },
    "data-ashlar-data-store-search-fields": { prop: "_searchFields", type: "list", read: zn, description: "Record fields to index for client-side search" },
    "data-ashlar-data-store-no-local-query": { prop: "noLocalQuery", type: "boolean", read: Nt, description: "Bypasses local IndexedDB query resolution, forcing remote fetching" },
    "data-ashlar-data-store-frozen": { type: "marker", description: "Applied at runtime to indicate store schema is locked in IndexedDB" }
  }, o = J(a), u = "_meta", i = "1.0", d = /* @__PURE__ */ Object.create(null);
  function s(D) {
    D && D.name === "QuotaExceededError" && q(document, "ashlar-data-store:quota-exceeded", { error: D });
  }
  function r() {
    const D = {};
    for (const P of document.querySelectorAll(`[${t}]`)) {
      const F = P.id;
      if (F) {
        const V = P.getAttribute("data-ashlar-data-store-indexes") || "";
        D[F] = {
          indexes: V.split(",").map((z) => z.trim()).filter(Boolean)
        };
      }
    }
    return D;
  }
  let l = null, g = null;
  function m(D) {
    if (!D) return Lt;
    const P = D.getAttribute("data-ashlar-data-store-db");
    if (P === null) return Lt;
    const F = P.trim();
    return F || (K('[ashlar-data-store] Empty data-ashlar-data-store-db attribute — falling back to "' + Lt + '"', D), Lt);
  }
  function _(D) {
    if (g) return g;
    const P = D || (typeof document < "u" ? document.querySelector(`[${t}]`) : null);
    return l = m(P), g = mo({
      name: l,
      getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
      getRequiredStores: r,
      metaStore: u,
      onBlocked: () => q(document, "ashlar-data-store:blocked", { db: l }),
      warn: (F) => K(F)
    }), g;
  }
  const f = () => _().get();
  async function y(D) {
    if (!we() || !D) return D;
    const P = { ...D }, F = P.id, V = await Bi(P);
    return !V || !V.encrypted ? D : {
      ...V,
      id: F
    };
  }
  async function h(D) {
    return !D || !D.encrypted || !we() ? D : Ui(D, { silent: !0 });
  }
  const c = (D, P) => f().then((F) => F ? F.transaction(D, P).objectStore(D) : null);
  function p(D) {
    return new Promise((P, F) => {
      D.onsuccess = () => P(D.result), D.onerror = () => F(D.error);
    });
  }
  const E = (D) => c(D, "readonly").then((P) => P ? p(P.getAll()) : []).then((P) => we() ? Promise.all(P.map((F) => h(F))) : P), T = (D) => {
    if (typeof D == "string" && D.trim() !== "") {
      const P = Number(D);
      return Number.isFinite(P) && String(P) === D.trim() ? P : void 0;
    }
    if (typeof D == "number" && Number.isFinite(D)) return String(D);
  }, L = (D, P) => c(D, "readonly").then((F) => F ? p(F.get(P)).then((V) => {
    if (V !== void 0) return V;
    const z = T(P);
    return z === void 0 ? null : p(F.get(z));
  }) : null).then((F) => F ? h(F) : null), A = (D) => c(D, "readonly").then((P) => P ? p(P.count()) : 0), v = (D) => c(u, "readonly").then((P) => P ? p(P.get(D)) : null);
  function w(D) {
    if (D._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function b(D, {
    records: P = [],
    ids: F = [],
    resolveIds: V = !1,
    reset: z = !1,
    snapshot: X = !0,
    syncedAt: Et = D.lastSyncedAt,
    total: ge
  } = {}) {
    w(D);
    const Ut = we() ? await Promise.all(P.map(y)) : P, _e = await f();
    if (w(D), !_e) throw new Error("IndexedDB is unavailable");
    const St = D._writing = _e.transaction(X ? [D._name, u] : D._name, "readwrite"), tr = new Promise((ht, Jt) => {
      St.oncomplete = ht, St.onabort = () => Jt(St.error || new DOMException("Write aborted", "AbortError"));
    });
    try {
      const ht = St.objectStore(D._name);
      z && ht.clear();
      for (const Ht of Ut) ht.put(Ht);
      if (V && F.length) {
        const Ht = await Promise.all(F.map((ye) => p(ht.getKey(ye))));
        F = F.map((ye, li) => Ht[li] === void 0 ? T(ye) : ye);
      }
      for (const Ht of F) Ht !== void 0 && ht.delete(Ht);
      const Jt = ge !== void 0 ? ge : await p(ht.count());
      return X && St.objectStore(u).put({
        key: D._name,
        schema_version: i,
        last_synced_at: Et,
        has_cache: !z || Et !== null,
        record_count: Jt
      }), await tr, w(D), Jt;
    } catch (ht) {
      try {
        St.abort();
      } catch {
      }
      throw await tr.catch(() => {
      }), D._destroyed || s(St.error || ht), St.error || ht;
    } finally {
      D._writing = null;
    }
  }
  function S(D) {
    if (this.dom = D, this._name = D.id, this._name || K("[ashlar-data-store] missing id — the store cannot be addressed", D), Y(this, D, o), !g)
      _(D);
    else {
      const P = m(D);
      P !== l && K(`[ashlar-data-store] Conflicting data-ashlar-data-store-db="${P}" on #${this._name || "(anonymous)"} ignored — using "${l}"`, D);
    }
    return this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), d[this._name] = this, C(this), this.ready = U(this), this;
  }
  function C(D) {
    D._handlers = {
      create: (P) => k(D, "create", P.detail, () => x(D, P.detail)),
      update: (P) => k(D, "update", P.detail, () => O(D, P.detail)),
      delete: (P) => k(D, "delete", P.detail, () => M(D, P.detail)),
      "bulk-delete": (P) => k(D, "bulk-delete", P.detail, () => N(D, P.detail)),
      "force-sync": () => D.forceSync(),
      "apply-query": (P) => {
        const F = P.detail;
        if (!Array.isArray(F == null ? void 0 : F.records)) return;
        const V = D.applyQuery(F.records, F.meta);
        typeof F.respondWith == "function" && F.respondWith(V);
      },
      "apply-sync": (P) => {
        const F = P.detail;
        if (!Array.isArray(F == null ? void 0 : F.records) || !Array.isArray(F.deletedIds)) return;
        const V = D.applySync(F.records, F.deletedIds, F.syncedAt, F.meta);
        typeof F.respondWith == "function" && F.respondWith(V);
      },
      "sync-failed": (P) => {
        D.isSyncing = !1, q(D.dom, "ashlar-data-store:sync-error", {
          store: D._name,
          error: P.detail && P.detail.error,
          status: P.detail && P.detail.status
        });
      }
    };
    for (const [P, F] of Object.entries(D._handlers))
      D.dom.addEventListener(`ashlar-data-store:request-${P}`, F);
  }
  function R(D, P) {
    const F = D._mutationChain.then(async () => (w(D), await D.ready, w(D), P()));
    return D._mutationChain = F.then(() => {
    }, () => {
    }), F;
  }
  function k(D, P, F, V) {
    return R(D, async () => {
      if (await D._population, w(D), D.initializationError) throw D.initializationError;
      return V();
    }).catch((z) => {
      D._destroyed || (console.error("[ashlar-data-store] " + P + " failed:", z), q(D.dom, "ashlar-data-store:mutation-error", {
        store: D._name,
        action: P,
        requestId: F && F.requestId,
        error: z
      }));
    });
  }
  async function I(D, P) {
    const F = await b(D, P);
    w(D), D.totalCount = F, D.hasCache = D.isLoaded = D.canServe = !0;
  }
  async function x(D, { tempId: P, data: F = {}, requestId: V } = {}) {
    const z = { ...F, id: P };
    await I(D, { records: [z] }), D._destroyed || q(D.dom, "ashlar-data-store:created", { store: D._name, record: z, tempId: P, requestId: V });
  }
  async function O(D, { id: P, data: F = {}, requestId: V } = {}) {
    const z = await L(D._name, P);
    if (!z) throw new Error(`Record not found: ${P}`);
    const X = { ...z, ...F, id: F.id === void 0 ? z.id : F.id };
    await I(D, { records: [X], ids: X.id !== z.id ? [z.id] : [] }), D._destroyed || q(D.dom, "ashlar-data-store:updated", { store: D._name, record: X, previous: z, requestId: V });
  }
  async function M(D, { id: P, requestId: F } = {}) {
    const V = await L(D._name, P);
    V && await I(D, { ids: [V.id] }), D._destroyed || q(D.dom, "ashlar-data-store:deleted", {
      store: D._name,
      id: V ? V.id : P,
      requestId: F,
      ...!V && { missing: !0 }
    });
  }
  async function N(D, { ids: P = [], requestId: F } = {}) {
    const z = (await Promise.all(P.map((X) => L(D._name, X)))).filter(Boolean).map((X) => X.id);
    z.length && await I(D, { ids: z }), D._destroyed || q(D.dom, "ashlar-data-store:deleted", { store: D._name, ids: z, requestId: F });
  }
  function B(D) {
    let P = null;
    const F = D.dom.getAttribute("data-ashlar-data-store-seed");
    if (F && (P = document.getElementById(F), !P))
      try {
        P = document.querySelector(F);
      } catch {
      }
    return P || (P = D.dom.querySelector('script[type="application/json"]') || D.dom.querySelector("script")), P && P.textContent ? po(P.textContent) : null;
  }
  function U(D) {
    const P = B(D);
    return D._seedRecords = P, D._population = Promise.resolve(), P ? (D.lastSyncedAt = Math.floor(Date.now() / 1e3), D.totalCount = P.length, D.hasCache = !0, D.isLoaded = !0, D.canServe = !0, D.isInitialized = !0, D._readyTimer = setTimeout(() => {
      D._destroyed || (q(D.dom, "ashlar-data-store:ready", { store: D._name, count: D.totalCount, source: "seed" }), D._destroyed || q(D.dom, "ashlar-data-store:initialized", { store: D._name, hasCache: !0, lastSyncedAt: D.lastSyncedAt, count: D.totalCount, source: "seed" }));
    }, 0), D._population = f().then((F) => {
      if (!F) throw new Error("IndexedDB is unavailable");
      return b(D, { records: P, reset: !0 });
    }).then(() => {
      D._destroyed || (D._seedRecords = null);
    }), D._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : f().then((F) => {
      if (!F) throw new Error("IndexedDB is unavailable");
      return v(D._name);
    }).then(async (F) => {
      if (!D._destroyed) {
        if (F && F.schema_version !== i) {
          if (await b(D, { reset: !0 }), D._destroyed) return;
          F = null;
        }
        D.lastSyncedAt = (F == null ? void 0 : F.last_synced_at) || null, D.totalCount = (F == null ? void 0 : F.record_count) || 0, D.hasCache = (F == null ? void 0 : F.has_cache) === !0 || D.totalCount > 0, !(D.hasCache && (D.isLoaded = D.canServe = !0, q(D.dom, "ashlar-data-store:ready", { store: D._name, count: D.totalCount, source: "cache" }), D._destroyed)) && (D.isInitialized = !0, q(D.dom, "ashlar-data-store:initialized", { store: D._name, hasCache: D.hasCache, lastSyncedAt: D.lastSyncedAt, count: D.totalCount }));
      }
    }).catch((F) => {
      if (!D._destroyed)
        return D.isInitialized = !0, D.isLoaded = !1, D.canServe = !1, D.hasCache = !1, D.isSyncing = !1, D.initializationError = F, q(D.dom, "ashlar-data-store:initialization-error", { store: D._name, error: F }), { ok: !1, error: F };
    });
  }
  function H(D) {
    D.isSyncing = !0, q(D.dom, "ashlar-data-store:request-remote-sync", { since: D.lastSyncedAt });
  }
  const W = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function G(D, P, F) {
    return co(D, P, F);
  }
  function st(D, P) {
    return ho(P, D.presenters && D.presenters.computed);
  }
  function pe(D, P, F) {
    return uo(P, F, D._searchFields, W);
  }
  const Ft = (D) => D._seedRecords ? Promise.resolve(D._seedRecords) : E(D._name), Bt = (D, P) => {
    if (!D._seedRecords) return L(D._name, P);
    const F = T(P), V = D._seedRecords.find((z) => z.id === P) || (F === void 0 ? null : D._seedRecords.find((z) => z.id === F));
    return Promise.resolve(V || null);
  };
  function Zn(D) {
    D._seedRecords = null, D._population = Promise.resolve();
  }
  S.prototype.getAll = function(D = {}) {
    const P = this;
    return Ft(P).then((F) => {
      const V = pe(P, F, D);
      return {
        data: st(P, V.records),
        total: V.total,
        filtered: V.filtered
      };
    });
  }, S.prototype.getById = function(D) {
    return Bt(this, D).then((P) => P ? st(this, [P])[0] : null);
  }, S.prototype.count = function(D) {
    return !(D && Object.keys(D).length > 0) && !this._seedRecords ? A(this._name) : Ft(this).then((F) => ni(F, D).length);
  }, S.prototype.aggregate = function(D, P) {
    return Ft(this).then((F) => G(F, D, P));
  }, S.prototype.setPresenters = function(D) {
    this.presenters = D;
  }, Object.defineProperty(S.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), S.prototype.applySync = function(D, P, F, V) {
    V = V || {};
    const z = this;
    return R(z, async () => {
      await z._population;
      const X = await b(z, { records: D, ids: P, resolveIds: !0, syncedAt: F, total: V.total });
      w(z), z.totalCount = X, z.hasCache = !0;
      const Et = !z.isLoaded;
      return z.isLoaded = !0, z.canServe = !0, z.isSyncing = !1, z.lastSyncedAt = F, Et ? (q(z.dom, "ashlar-data-store:loaded", { store: z._name, count: z.totalCount, meta: V }), z._destroyed || q(z.dom, "ashlar-data-store:ready", { store: z._name, count: z.totalCount, source: "server", meta: V })) : q(z.dom, "ashlar-data-store:synced", {
        store: z._name,
        added: D.length,
        deleted: P.length,
        changed: !0,
        meta: V
      }), { ok: !0 };
    }).catch((X) => {
      if (z._destroyed) return Or(X);
      z.isSyncing = !1;
      const Et = X && X.message ? X.message : String(X);
      return console.error("[ashlar-data-store] applySync failed:", X), q(z.dom, "ashlar-data-store:sync-error", {
        store: z._name,
        error: Et
      }), Or(X);
    });
  }, S.prototype.applyQuery = function(D, P) {
    P = P || {};
    const F = this;
    return R(F, async () => {
      try {
        await F._population;
      } catch {
        return F._destroyed ? [] : st(F, D);
      }
      const V = await b(F, { records: D, snapshot: !1, total: P.total });
      return w(F), F.totalCount = V, D.length > 0 && (F.canServe = !0), st(F, D);
    }).catch((V) => (F._destroyed || console.error("[ashlar-data-store] applyQuery failed:", V), []));
  }, S.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || H(this);
  }, S.prototype.fullReload = function() {
    const D = this;
    return R(D, async () => {
      await D._population.catch(() => {
      }), await b(D, { reset: !0, syncedAt: null }), Zn(D), D.isLoaded = D.hasCache = D.canServe = !1, D.lastSyncedAt = null, D.totalCount = 0, H(D);
    }).catch((P) => {
      if (!D._destroyed) throw P;
    });
  }, S.prototype.destroy = function() {
    if (!this._destroyed) {
      if (this._destroyed = !0, clearTimeout(this._readyTimer), this._writing)
        try {
          this._writing.abort();
        } catch {
        }
      if (this._handlers) {
        for (const [D, P] of Object.entries(this._handlers))
          this.dom.removeEventListener(`ashlar-data-store:request-${D}`, P);
        this._handlers = null;
      }
      d[this._name] === this && delete d[this._name], delete this.dom[e];
    }
  };
  function si() {
    const D = Object.values(d);
    for (const z of D) clearTimeout(z._readyTimer);
    const P = D.map((z) => Promise.all([z.ready, z._population.catch(() => {
    }), z._mutationChain])), F = Promise.all(P).then(() => f()).then((z) => {
      if (!z) return !1;
      const X = Array.from(z.objectStoreNames);
      return new Promise((Et, ge) => {
        const Ut = z.transaction(X, "readwrite");
        X.forEach((_e) => Ut.objectStore(_e).clear()), Ut.oncomplete = () => Et(!0), Ut.onabort = () => ge(Ut.error);
      });
    }).then((z) => {
      z && D.forEach((X) => {
        X._destroyed || (Zn(X), X.isLoaded = !1, X.canServe = !1, X.isInitialized = !0, X.initializationError = null, X.hasCache = !1, X.isSyncing = !1, X.lastSyncedAt = null, X.totalCount = 0);
      });
    }), V = F.catch(() => {
    });
    for (const z of D) z._mutationChain = V;
    return F;
  }
  const oi = "data-ashlar-data-store-frozen";
  function Je(D, P) {
    D.setAttribute(oi, P);
  }
  const me = j(t, e, S, "ashlar-data-store", {
    attributes: a
  });
  me.clearAll = si, me.init = me, me.setStorageKey = fr, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = fr);
})();
const go = {
  offset: "offset",
  limit: "limit",
  search: "search",
  sortField: "sort_field",
  sortDir: "sort_dir"
};
function Vt(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => {
    const a = String(e);
    return n === 0 ? a.replace(/\/+$/, "") : a.replace(/^\/+/, "").replace(/\/+$/, "");
  }).filter(Boolean).join("/");
}
function Te(t, e) {
  return Vt(/^([a-z][a-z\d+.-]*:)?\/\//i.test(e) ? "" : t, e);
}
function _o(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, go);
  if (e && typeof e == "object")
    for (const o in e)
      e[o] !== void 0 && e[o] !== null && e[o] !== "" && (n[o] = e[o]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((o) => {
    const u = t.filters[o];
    Array.isArray(u) && u.length > 0 && a.append(o, u.join(","));
  }), a.toString();
}
function yo(t, e, n) {
  let a = Vt(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function Mr(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(_) {
    const f = _[e];
    f && f.refreshConfig();
  }
  function o(_) {
    return _.getAttribute("data-ashlar-api-path") || _.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const u = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: Q, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: o, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: o, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: Q, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = J(u);
  function d(_) {
    return _.ok ? _.status === 204 ? null : _.json() : _.json().catch(() => null).then((f) => {
      const y = new Error("HTTP " + _.status + ": " + _.statusText);
      throw y.status = _.status, y.data = f, y;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function l(_, f) {
    return !_ || f == null ? _ || "query" : (s.has(_) || s.set(_, ++r), "page:" + s.get(_) + ":" + f);
  }
  function g(_) {
    return this.dom = _, Y(this, _, i), _[e] = this, _[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, m(this), this;
  }
  g.prototype.refreshConfig = function() {
    const _ = this.dom;
    this.credentials = "same-origin", this.headers = Kr(this.rawHeaders);
    const f = {}, y = _.getAttribute("data-ashlar-api-param-offset");
    y && (f.offset = y);
    const h = _.getAttribute("data-ashlar-api-param-limit");
    h && (f.limit = h);
    const c = _.getAttribute("data-ashlar-api-param-search");
    c && (f.search = c);
    const p = _.getAttribute("data-ashlar-api-param-sort-field");
    p && (f.sortField = p);
    const E = _.getAttribute("data-ashlar-api-param-sort-dir");
    E && (f.sortDir = E), this.paramKeys = f;
    const T = _.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = T !== null ? +T : 200, q(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, g.prototype._reqHeaders = function(_) {
    const f = Object.assign({}, this.headers);
    return !f.Accept && !f.accept && (f.Accept = "application/json"), !f["Content-Type"] && !f["content-type"] && (f["Content-Type"] = "application/json"), _ && (f["X-Idempotency-Key"] = _), f;
  }, g.prototype.cancel = function(_) {
    return _ && this._inflight.has(_) ? (this._inflight.get(_).abort(), this._inflight.delete(_), !0) : !1;
  }, g.prototype.fetchDelta = function(_, f) {
    const y = this;
    let h = Vt(y.baseUrl, y.path);
    _ != null && _ !== "" && (h += (h.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(_));
    const c = f || "sync";
    y._inflight.has(c) && y._inflight.get(c).abort();
    const p = new AbortController();
    return y._inflight.set(c, p), window.fetch(h, {
      method: "GET",
      headers: y._reqHeaders(),
      credentials: y.credentials,
      signal: p.signal
    }).then(d).finally(function() {
      y._inflight.get(c) === p && y._inflight.delete(c);
    });
  }, g.prototype.query = function(_, f) {
    const y = this, h = _o(_, y.paramKeys), c = yo(y.baseUrl, y.path, h), p = l(f, _ && _.offset);
    y._inflight.has(p) && y._inflight.get(p).abort();
    const E = new AbortController();
    return y._inflight.set(p, E), window.fetch(c, {
      method: "GET",
      headers: y._reqHeaders(),
      credentials: y.credentials,
      signal: E.signal
    }).then(d).finally(function() {
      y._inflight.get(p) === E && y._inflight.delete(p);
    });
  }, g.prototype.create = function(_, f, y) {
    const h = this;
    return window.fetch(Te(h.baseUrl, f || h.path), {
      method: "POST",
      headers: h._reqHeaders(y),
      credentials: h.credentials,
      body: JSON.stringify(_)
    }).then(d);
  }, g.prototype.update = function(_, f, y, h, c) {
    const p = this;
    y != null && (f = Object.assign({}, f, { expected_version: y }));
    const E = h ? Te(p.baseUrl, h) : Vt(p.baseUrl, p.path, _);
    return window.fetch(E, {
      method: "PUT",
      headers: p._reqHeaders(c),
      credentials: p.credentials,
      body: JSON.stringify(f)
    }).then(d);
  }, g.prototype.delete = function(_, f, y) {
    const h = this, c = f ? Te(h.baseUrl, f) : Vt(h.baseUrl, h.path, _);
    return window.fetch(c, {
      method: "DELETE",
      headers: h._reqHeaders(y),
      credentials: h.credentials
    }).then(d);
  }, g.prototype.bulkDelete = function(_, f, y) {
    const h = this, c = f ? Te(h.baseUrl, f) : Vt(h.baseUrl, h.path, "bulk-delete");
    return window.fetch(c, {
      method: "DELETE",
      headers: h._reqHeaders(y),
      credentials: h.credentials,
      body: JSON.stringify({ ids: _ })
    }).then(d);
  };
  function m(_) {
    _._handlers = {
      sync: function(f) {
        const y = f.detail || {}, h = y.meta && y.meta.targetEl ? y.meta.targetEl : null;
        _.fetchDelta(y.since, h).then(function(c) {
          q(_.dom, "ashlar-api-connector:fetched", { data: c, since: y.since, meta: y.meta || null });
        }).catch(function(c) {
          c && c.name === "AbortError" || q(_.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: c.message,
            status: c.status || 0,
            data: c.data || null,
            since: y.since,
            meta: y.meta || null
          });
        });
      },
      query: function(f) {
        const y = f.detail || {}, h = y.query || y, c = y.meta && y.meta.targetEl ? y.meta.targetEl : null, p = l(c, h.offset), E = _.queryDebounce;
        function T(A, v, w) {
          _.query(v, w).then(function(b) {
            const S = b || {};
            q(_.dom, "ashlar-api-connector:fetched", {
              data: S.data || (Array.isArray(S) ? S : []),
              total: S.total,
              filtered: S.filtered,
              offset: v.offset,
              queryGen: v.queryGen,
              meta: A.meta || null
            });
          }).catch(function(b) {
            b && b.name === "AbortError" || q(_.dom, "ashlar-api-connector:error", {
              action: "query",
              error: b.message,
              status: b.status || 0,
              data: b.data || null,
              meta: A.meta || null
            });
          });
        }
        if (E === 0) {
          T(y, h, c);
          return;
        }
        _._queryTimers.has(p) && clearTimeout(_._queryTimers.get(p));
        const L = setTimeout(function() {
          _._queryTimers.delete(p), T(y, h, c);
        }, E);
        _._queryTimers.set(p, L);
      },
      cancel: function(f) {
        const y = f.detail || {}, h = y.meta && y.meta.targetEl ? y.meta.targetEl : y.targetEl || y.key;
        h && _.cancel(h);
      },
      create: function(f) {
        const y = f.detail || {};
        _.create(y.data, y.url, y.idempotencyKey).then(function(h) {
          const c = Mr(h);
          q(_.dom, "ashlar-api-connector:created", {
            record: c.record,
            tempId: y.tempId,
            message: c.message,
            meta: y.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || q(_.dom, "ashlar-api-connector:error", {
            action: "create",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            tempId: y.tempId,
            meta: y.meta || null
          });
        });
      },
      update: function(f) {
        const y = f.detail || {};
        _.update(y.id, y.data, y.expected_version, y.url, y.idempotencyKey).then(function(h) {
          const c = Mr(h);
          q(_.dom, "ashlar-api-connector:updated", {
            record: c.record,
            id: y.id,
            message: c.message,
            meta: y.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || q(_.dom, "ashlar-api-connector:error", {
            action: "update",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            id: y.id,
            conflictData: h.status === 409 ? h.data : null,
            meta: y.meta || null
          });
        });
      },
      delete: function(f) {
        const y = f.detail || {};
        _.delete(y.id, y.url, y.idempotencyKey).then(function(h) {
          const c = h && h.message ? h.message : null;
          q(_.dom, "ashlar-api-connector:deleted", {
            response: h,
            id: y.id,
            message: c,
            meta: y.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || q(_.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            id: y.id,
            meta: y.meta || null
          });
        });
      },
      bulkDelete: function(f) {
        const y = f.detail || {};
        _.bulkDelete(y.ids, y.url, y.idempotencyKey).then(function(h) {
          const c = h && h.message ? h.message : null;
          q(_.dom, "ashlar-api-connector:bulk-deleted", {
            response: h,
            ids: y.ids,
            message: c,
            meta: y.meta || null
          });
        }).catch(function(h) {
          h && h.name === "AbortError" || q(_.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: h.message,
            status: h.status || 0,
            data: h.data || null,
            ids: y.ids,
            meta: y.meta || null
          });
        });
      }
    }, _.dom.addEventListener("ashlar-api-connector:request-sync", _._handlers.sync), _.dom.addEventListener("ashlar-api-connector:request-query", _._handlers.query), _.dom.addEventListener("ashlar-api-connector:request-cancel", _._handlers.cancel), _.dom.addEventListener("ashlar-api-connector:request-create", _._handlers.create), _.dom.addEventListener("ashlar-api-connector:request-update", _._handlers.update), _.dom.addEventListener("ashlar-api-connector:request-delete", _._handlers.delete), _.dom.addEventListener("ashlar-api-connector:request-bulk-delete", _._handlers.bulkDelete);
  }
  g.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const _ = this;
    _._inflight && (_._inflight.forEach(function(f) {
      f.abort();
    }), _._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(f) {
      f && clearTimeout(f);
    }), this._queryTimers.clear()), this._handlers && (_.dom.removeEventListener("ashlar-api-connector:request-sync", _._handlers.sync), _.dom.removeEventListener("ashlar-api-connector:request-query", _._handlers.query), _.dom.removeEventListener("ashlar-api-connector:request-cancel", _._handlers.cancel), _.dom.removeEventListener("ashlar-api-connector:request-create", _._handlers.create), _.dom.removeEventListener("ashlar-api-connector:request-update", _._handlers.update), _.dom.removeEventListener("ashlar-api-connector:request-delete", _._handlers.delete), _.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", _._handlers.bulkDelete), _._handlers = null), delete this.dom[e], delete this.dom[n];
  }, j(t, e, g, "ashlar-api-connector", {
    attributes: u
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(f) {
    const y = f[e];
    y && y.refreshConfig();
  }
  const o = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: Q, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: Q, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: Q, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, u = J(o);
  function i(f) {
    const y = f && f.content !== void 0 ? f.content : f, h = f && f.message ? f.message : null;
    return { content: y, message: h };
  }
  function d(f) {
    return this.dom = f, Y(this, f, u), f[e] = this, f[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, _(this), this;
  }
  d.prototype.refreshConfig = function() {
    const f = this.dom;
    this.credentials = "same-origin";
    const y = f.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = Kr(y, "ashlar-couchdb-connector"), this.auth && K("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), y.toLowerCase().includes("authorization") && K("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), q(f, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(f, y, h) {
    const c = Object.assign({}, Zt(f.headers, f.auth), h || {});
    return y && (c["Idempotency-Key"] = y), c;
  }
  d.prototype.fetchDelta = function(f) {
    const y = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const h = this._deltaController.signal, c = ["include_docs=true", "feed=normal"];
    f && c.push("since=" + encodeURIComponent(f));
    const p = Tt(y.url, y.db, "_changes") + "?" + c.join("&");
    return window.fetch(p, { method: "GET", headers: Zt(y.headers, y.auth), credentials: y.credentials, signal: h }).then((E) => {
      if (!E.ok) throw new Error("HTTP " + E.status + ": " + E.statusText);
      return E.json();
    }).then((E) => {
      const T = E.results || [];
      return {
        data: T.filter((L) => !L.deleted && L.doc).map((L) => Object.assign({}, L.doc, { id: L.doc._id })),
        deleted: T.filter((L) => L.deleted).map((L) => L.id),
        synced_at: E.last_seq || f || ""
      };
    }).finally(() => {
      y._deltaController && y._deltaController.signal === h && (y._deltaController = null);
    });
  };
  function r(f, y, h) {
    const c = Object.assign({ _id: y.id }, y);
    return c._id || delete c._id, window.fetch(Tt(f.url, f.db), {
      method: "POST",
      headers: s(f, h),
      credentials: f.credentials,
      body: JSON.stringify(c)
    }).then((p) => {
      if (!p.ok) throw new Error("HTTP " + p.status + ": " + p.statusText);
      return p.json();
    }).then((p) => {
      const E = i(p), T = E.content;
      return { record: Object.assign({}, c, { id: T.id, _id: T.id, _rev: T.rev }), message: E.message };
    });
  }
  d.prototype.create = function(f, y) {
    return r(this, f, y).then((h) => h.record);
  };
  function l(f, y, h, c) {
    const p = Object.assign({ id: String(y), _id: String(y) }, h), E = p._rev || p.rev;
    return (E ? Promise.resolve(E) : window.fetch(Tt(f.url, f.db, null, y), { method: "GET", headers: Zt(f.headers, f.auth), credentials: f.credentials }).then((L) => {
      if (!L.ok) throw new Error("Could not retrieve document for revision mapping");
      return L.json().then((A) => A._rev);
    })).then((L) => {
      const A = Object.assign({}, p, { _rev: L });
      delete A.rev;
      const v = s(f, c, { "If-Match": L });
      return window.fetch(Tt(f.url, f.db, null, y), {
        method: "PUT",
        headers: v,
        credentials: f.credentials,
        body: JSON.stringify(A)
      }).then((w) => {
        if (w.ok) return w.json().then((b) => {
          const S = i(b);
          return { record: Object.assign({}, A, { _rev: S.content.rev }), message: S.message };
        });
        if (w.status === 409) return w.json().then((b) => {
          const S = new Error("Conflict");
          throw S.status = 409, S.data = b, S;
        });
        throw new Error("HTTP " + w.status + ": " + w.statusText);
      });
    });
  }
  d.prototype.update = function(f, y, h) {
    return l(this, f, y, h).then((c) => c.record);
  };
  function g(f, y, h, c) {
    return (h ? Promise.resolve(h) : window.fetch(Tt(f.url, f.db, null, y), { method: "GET", headers: Zt(f.headers, f.auth), credentials: f.credentials }).then((E) => {
      if (!E.ok) throw new Error("Could not retrieve document for revision delete");
      return E.json().then((T) => T._rev);
    })).then((E) => {
      const T = Tt(f.url, f.db, null, y) + "?rev=" + encodeURIComponent(E);
      return window.fetch(T, { method: "DELETE", headers: s(f, c), credentials: f.credentials }).then((L) => {
        if (!L.ok) throw new Error("HTTP " + L.status + ": " + L.statusText);
        return L.json();
      }).then((L) => {
        const A = i(L);
        return { response: A.content, message: A.message };
      });
    });
  }
  d.prototype.delete = function(f, y, h) {
    return g(this, f, y, h).then((c) => c.response);
  };
  function m(f, y, h) {
    return !y || y.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(Tt(f.url, f.db, "_all_docs"), {
      method: "POST",
      headers: Zt(f.headers, f.auth),
      credentials: f.credentials,
      body: JSON.stringify({ keys: y })
    }).then((c) => {
      if (!c.ok) throw new Error("HTTP " + c.status + ": " + c.statusText);
      return c.json();
    }).then((c) => {
      const E = (c.rows || []).filter((T) => !T.error && T.value && T.value.rev).map((T) => ({ _id: T.id, _rev: T.value.rev, _deleted: !0 }));
      return E.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(Tt(f.url, f.db, "_bulk_docs"), {
        method: "POST",
        headers: s(f, h),
        credentials: f.credentials,
        body: JSON.stringify({ docs: E })
      }).then((T) => {
        if (!T.ok) throw new Error("HTTP " + T.status + ": " + T.statusText);
        return T.json();
      }).then((T) => {
        const L = i(T);
        return { response: { ok: !0, results: L.content, deletedCount: E.length }, message: L.message };
      });
    });
  }
  d.prototype.bulkDelete = function(f, y) {
    return m(this, f, y).then((h) => h.response);
  };
  function _(f) {
    f._handlers = {
      sync: function(y) {
        const h = y.detail || {};
        f.fetchDelta(h.since).then(function(c) {
          q(f.dom, "ashlar-couchdb-connector:fetched", { data: c, since: h.since, meta: h.meta || null });
        }).catch(function(c) {
          c && c.name === "AbortError" || q(f.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: c.message,
            status: c.status || 0,
            since: h.since,
            meta: h.meta || null
          });
        });
      },
      create: function(y) {
        const h = y.detail || {};
        r(f, h.data, h.idempotencyKey).then(function(c) {
          q(f.dom, "ashlar-couchdb-connector:created", { record: c.record, tempId: h.tempId, message: c.message, meta: h.meta || null });
        }).catch(function(c) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: c.message,
            status: c.status || 0,
            tempId: h.tempId,
            meta: h.meta || null
          });
        });
      },
      update: function(y) {
        const h = y.detail || {}, c = Object.assign({}, h.data);
        h.expected_version !== void 0 && (c._rev = h.expected_version), l(f, h.id, c, h.idempotencyKey).then(function(p) {
          q(f.dom, "ashlar-couchdb-connector:updated", { record: p.record, id: h.id, message: p.message, meta: h.meta || null });
        }).catch(function(p) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: p.message,
            status: p.status || 0,
            id: h.id,
            data: p.status === 409 ? p.data : null,
            conflictData: p.status === 409 ? p.data : null,
            meta: h.meta || null
          });
        });
      },
      delete: function(y) {
        const h = y.detail || {};
        g(f, h.id, h.rev, h.idempotencyKey).then(function(c) {
          q(f.dom, "ashlar-couchdb-connector:deleted", { response: c.response, id: h.id, message: c.message, meta: h.meta || null });
        }).catch(function(c) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: c.message,
            status: c.status || 0,
            id: h.id,
            meta: h.meta || null
          });
        });
      },
      bulkDelete: function(y) {
        const h = y.detail || {};
        m(f, h.ids, h.idempotencyKey).then(function(c) {
          q(f.dom, "ashlar-couchdb-connector:bulk-deleted", { response: c.response, ids: h.ids, message: c.message, meta: h.meta || null });
        }).catch(function(c) {
          q(f.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: c.message,
            status: c.status || 0,
            ids: h.ids,
            meta: h.meta || null
          });
        });
      }
    }, f.dom.addEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.addEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.addEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.addEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete);
  }
  d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const f = this;
    f._deltaController && (f._deltaController.abort(), f._deltaController = null), f._handlers && (f.dom.removeEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.removeEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.removeEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.removeEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete), f._handlers = null), delete this.dom[e], delete this.dom[n];
  }, j(t, e, d, "ashlar-couchdb-connector", {
    attributes: o
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, o = 3e4;
  function u(m) {
    const _ = m[e];
    _ && (_.command === "connect" ? _._open() : _._disconnect());
  }
  function i(m) {
    const _ = m[e];
    !_ || _.command !== "connect" || (_._drop("url-changed"), _._open());
  }
  const d = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: u, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: Q, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = J(d), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function l(m, _) {
    return m === "sync" ? { since: _.since } : m === "query" ? { query: _.query || {} } : m === "create" ? { data: _.data, idempotencyKey: _.idempotencyKey } : m === "update" ? { id: _.id, data: _.data, expected_version: _.expected_version, idempotencyKey: _.idempotencyKey } : m === "delete" ? { id: _.id, idempotencyKey: _.idempotencyKey } : { ids: _.ids, idempotencyKey: _.idempotencyKey };
  }
  function g(m) {
    this.dom = m, Y(this, m, s), m[e] = this, m[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const _ = this;
    this._onRequest = function(f) {
      _._request(r[f.type], f.detail || {});
    };
    for (const f in r) m.addEventListener(f, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  g.prototype._open = function() {
    if (this._socket || this._timer) return;
    const m = this, _ = this.url;
    this._attempt++, this._status = "connecting", q(this.dom, "ashlar-websocket-connector:connecting", { url: _, attempt: this._attempt });
    let f;
    try {
      f = new WebSocket(_);
    } catch (y) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, y.message), this._held = [], q(this.dom, "ashlar-websocket-connector:disconnected", { url: _, code: 0, reason: y.message, willReconnect: !1 });
      return;
    }
    this._socket = f, f.onopen = function() {
      m._status = "connected", m._attempt = 0, q(m.dom, "ashlar-websocket-connector:connected", { url: _ });
      const y = m._held;
      m._held = [];
      for (let h = 0; h < y.length; h++) m._send(y[h]);
    }, f.onmessage = function(y) {
      m._receive(y.data);
    }, f.onclose = function(y) {
      m._socket = null, m._status = "disconnected", m._failPending("connection closed");
      const h = m.command === "connect";
      q(m.dom, "ashlar-websocket-connector:disconnected", { url: _, code: y.code, reason: y.reason, willReconnect: h }), h && m._scheduleReconnect();
    };
  }, g.prototype._scheduleReconnect = function() {
    const m = this, _ = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), o);
    this._timer = setTimeout(function() {
      m._timer = null, m._open();
    }, _);
  }, g.prototype._drop = function(m) {
    const _ = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, m), this._socket = null), _ && (this._status = "disconnected", this._failPending("connection closed"), q(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: m, willReconnect: !1 }));
  }, g.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, g.prototype._request = function(m, _) {
    const f = { ref: String(++this._seq), type: m, detail: _ };
    this._status === "connected" ? this._send(f) : this.command === "connect" ? this._held.push(f) : this._fail(f, 0, "disconnected", null);
  }, g.prototype._send = function(m) {
    this._pending.set(m.ref, m), this._socket.send(JSON.stringify(Object.assign({ ref: m.ref, type: m.type }, l(m.type, m.detail))));
  }, g.prototype._receive = function(m) {
    let _;
    try {
      _ = JSON.parse(m);
    } catch {
      K("[ashlar-websocket-connector] Ignored a frame that is not JSON:", m);
      return;
    }
    if (_.ref !== void 0) {
      const f = this._pending.get(String(_.ref));
      if (!f) return;
      this._pending.delete(f.ref), _.ok ? this._resolve(f, _.content, _.message || null) : this._fail(f, _.status || 0, _.error, _.data);
      return;
    }
    _.type === "changes" && q(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: _.data || [], deleted: _.deleted || [], synced_at: _.synced_at },
      since: null,
      meta: null
    });
  }, g.prototype._resolve = function(m, _, f) {
    const y = m.detail, h = y.meta || null, c = this.dom;
    if (m.type === "sync")
      q(c, "ashlar-websocket-connector:fetched", { data: _, since: y.since, meta: h });
    else if (m.type === "query") {
      const p = y.query || {}, E = _ || {};
      q(c, "ashlar-websocket-connector:fetched", {
        data: E.data || [],
        total: E.total,
        filtered: E.filtered,
        offset: p.offset,
        queryGen: p.queryGen,
        meta: h
      });
    } else m.type === "create" ? q(c, "ashlar-websocket-connector:created", { record: _, tempId: y.tempId, message: f, meta: h }) : m.type === "update" ? q(c, "ashlar-websocket-connector:updated", { record: _, id: y.id, message: f, meta: h }) : m.type === "delete" ? q(c, "ashlar-websocket-connector:deleted", { response: _, id: y.id, message: f, meta: h }) : q(c, "ashlar-websocket-connector:bulk-deleted", { response: _, ids: y.ids, message: f, meta: h });
  }, g.prototype._fail = function(m, _, f, y) {
    const h = m.detail;
    q(this.dom, "ashlar-websocket-connector:error", {
      action: m.type,
      error: f,
      status: _,
      data: y || null,
      conflictData: _ === 409 && y || null,
      since: h.since,
      id: h.id,
      ids: h.ids,
      tempId: h.tempId,
      meta: h.meta || null
    });
  }, g.prototype._failAll = function(m, _) {
    for (let f = 0; f < m.length; f++) this._fail(m[f], 0, _, null);
  }, g.prototype._failPending = function(m) {
    const _ = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(_, m);
  }, g.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const m in r) this.dom.removeEventListener(m, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, j(t, e, g, "ashlar-websocket-connector", {
    attributes: d
  });
})();
function bo(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function wo(t, e) {
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function vo(t, e) {
  const n = t || {}, a = e || {}, o = n.filters && typeof n.filters == "object" ? n.filters : {}, u = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, o, u),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class Ao {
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
  const a = "data-ashlar-data-coordinator-search", o = "data-ashlar-data-coordinator-filters", u = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", d = {
    "data-ashlar-data-coordinator": { prop: "_name", type: "string", description: "Coordinator name or identifier for data routing" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Scope name addressing the bound data store and connector" },
    "data-ashlar-data-coordinator-connector": { type: "string", description: "Selector, identifier, or namespace of the bound connector" },
    "data-ashlar-data-coordinator-mapper": { type: "string", effect: y, description: "Name of the registered data mapper transform" },
    "data-ashlar-data-coordinator-search": { prop: "_searchAttr", type: "string", effect: y, description: "Active search query term" },
    "data-ashlar-data-coordinator-filters": { prop: "_filtersAttr", type: "string", effect: y, description: "Active encoded filter parameters" },
    "data-ashlar-data-coordinator-sort-field": { prop: "_sortFieldAttr", type: "string", effect: y, description: "Sort field name" },
    "data-ashlar-data-coordinator-sort-direction": { prop: "_sortDirAttr", type: "enum", values: ["asc", "desc"], fallback: "asc", effect: y, description: "Sort direction" },
    "data-ashlar-data-coordinator-stale": { type: "string", description: "Staleness threshold in seconds, or never/-1" },
    "data-ashlar-data-coordinator-no-autosync": { type: "boolean", description: "Disables automatic synchronization upon state changes" }
  }, s = J(d), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function l(c) {
    const p = c.getAttribute("data-ashlar-data-coordinator-connector");
    if (p) return c.querySelector(p) || document.querySelector(p) || document.getElementById(p);
    const E = c.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (E) return E;
    for (const T of c.querySelectorAll("*")) {
      if (T.ashlarConnector) return T;
      for (const L of T.attributes) if (L.name.startsWith("data-ashlar-") && L.name.endsWith("-connector")) return T;
    }
    return null;
  }
  function g(c) {
    var E;
    if (!c) return "ashlar-connector";
    if ((E = c.ashlarConnector) != null && E.namespace) return c.ashlarConnector.namespace;
    const p = c.getAttribute("data-ashlar-connector");
    if (p && p !== "true") return p.startsWith("ashlar-") ? p : "ashlar-" + p + (p.endsWith("-connector") ? "" : "-connector");
    for (const T of c.attributes) if (T.name.startsWith("data-ashlar-") && T.name.endsWith("-connector")) return T.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function m(c) {
    const p = this;
    return this.dom = c, Y(this, c, s), this._name || K("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", c), c[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new Ao(), this._delivering = !1, this._queueQueryRefresh = Ct(() => {
      p._destroyed || p._refreshAll(null, !0);
    }), this.refreshMapper(), _(this), this._checkInitialSync(), this;
  }
  m.prototype._noAutosync = function(c) {
    var p;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((p = c.storeEl) != null && p.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, m.prototype._isStale = function(c) {
    var L, A;
    const p = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((L = c.storeEl) == null ? void 0 : L.getAttribute("data-ashlar-data-store-stale"));
    if (p === "never" || p === "-1") return !1;
    const E = parseInt(p, 10), T = isNaN(E) ? 300 : E;
    return !((A = c.store) != null && A.lastSyncedAt) || T === 0 || Date.now() / 1e3 - c.store.lastSyncedAt > T;
  }, m.prototype._checkInitialSync = function() {
    const c = this, p = this.findChildren();
    p.store && Promise.resolve(p.store.ready).then(() => {
      if (c._destroyed) return;
      const E = c.findChildren();
      E.store && !E.store.initializationError && E.connector && !c._noAutosync(E) && !E.store.isSyncing && (!E.store.hasCache || c._isStale(E)) && q(E.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((E) => c._reportError("store-initialize", E, null));
  }, m.prototype.refreshMapper = function() {
    var E, T;
    const c = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, p = c && ((T = (E = window.Ashlar) == null ? void 0 : E.getDataMapper) == null ? void 0 : T.call(E, c)) || null;
    this.mapper = { ingress: (p == null ? void 0 : p.ingress) || ((L) => L), egress: (p == null ? void 0 : p.egress) || ((L) => L) };
  }, m.prototype.findChildren = function() {
    const c = this.dom.querySelector("[data-ashlar-data-store]"), p = l(this.dom), E = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: c, connectorEl: p, queueEl: E, store: (c == null ? void 0 : c.ashlarDataStore) || null, connector: (p == null ? void 0 : p.ashlarConnector) || (p == null ? void 0 : p.ashlarApiConnector) || (p == null ? void 0 : p.ashlarCouchDbConnector) || (p == null ? void 0 : p.ashlarWebsocketConnector) || null, queue: (E == null ? void 0 : E.ashlarApiQueue) || null };
  }, m.prototype._fanOutRemote = function(c, p, E, T) {
    this._destroyed || (this.refreshMapper(), c.queue ? q(c.queueEl, "ashlar-api-queue:request-enqueue", E) : c.connector && q(c.connectorEl, g(c.connectorEl) + ":request-" + p, T));
  }, m.prototype._fanOutCreate = function(c, p, E) {
    const T = "_temp_" + ft(), L = this.mapper.egress(p);
    c.storeEl && q(c.storeEl, "ashlar-data-store:request-create", { tempId: T, data: p }), this._fanOutRemote(c, "create", { chainKey: T, op: "create", targetId: null, payload: L, expectedVersion: null, meta: { tempId: T, action: E } }, { data: L, url: E, meta: { entryId: ft(), queued: !1, op: "create", tempId: T } });
  }, m.prototype._fanOutUpdate = function(c, p, E, T, L) {
    const A = this, v = (w) => {
      if (A._destroyed) return;
      const b = A.mapper.egress(E);
      c.storeEl && q(c.storeEl, "ashlar-data-store:request-update", { id: p, data: E }), A._fanOutRemote(c, "update", { chainKey: p, op: "update", targetId: p, payload: b, expectedVersion: T, meta: { id: p, action: L, snapshot: w } }, { id: p, data: b, expected_version: T, url: L, meta: { entryId: ft(), queued: !1, op: "update", id: p, snapshot: w } });
    };
    c.store && typeof c.store.getById == "function" ? c.store.getById(p).then((w) => v(w ? Object.assign({}, w) : null)).catch(() => v(null)) : v(null);
  }, m.prototype._fanOutDelete = function(c, p) {
    const E = this, T = (L) => {
      E._destroyed || (c.storeEl && q(c.storeEl, "ashlar-data-store:request-delete", { id: p }), E._fanOutRemote(c, "delete", { chainKey: p, op: "delete", targetId: p, payload: null, expectedVersion: null, meta: { id: p, snapshot: L } }, { id: p, meta: { entryId: ft(), queued: !1, op: "delete", id: p, snapshot: L } }));
    };
    c.store && typeof c.store.getById == "function" ? c.store.getById(p).then((L) => T(L ? Object.assign({}, L) : null)).catch(() => T(null)) : T(null);
  }, m.prototype._fanOutBulkDelete = function(c, p) {
    const E = p.join(",");
    c.storeEl && q(c.storeEl, "ashlar-data-store:request-bulk-delete", { ids: p }), this._fanOutRemote(c, "bulk-delete", { chainKey: E, op: "bulk-delete", targetId: null, payload: { ids: p }, expectedVersion: null, meta: { bulkKey: E, ids: p } }, { ids: p, meta: { entryId: ft(), queued: !1, op: "bulk-delete", bulkKey: E } });
  }, m.prototype._requestStoreMutation = function(c, p, E) {
    if (!c.storeEl) return Promise.reject(new Error("Store element not found"));
    const T = ft(), L = this._mutationReceipts.wait(T);
    return q(c.storeEl, "ashlar-data-store:request-" + p, Object.assign({}, E, { requestId: T })), L;
  }, m.prototype._reportError = function(c, p, E) {
    this._destroyed || q(this.dom, "ashlar-data-coordinator:error", { operation: c, error: p, meta: E || null });
  }, m.prototype._owns = function(c) {
    var E;
    const p = this._name || ((E = this.findChildren().storeEl) == null ? void 0 : E.id);
    return !!c && c === p;
  }, m.prototype._currentQuery = function() {
    const c = this.dom.getAttribute(u), p = this.dom.getAttribute(i), E = new URLSearchParams(this.dom.getAttribute(o) || ""), T = {};
    for (const L of new Set(E.keys())) T[L] = E.getAll(L);
    return { search: this.dom.getAttribute(a) || "", filters: T, sort: c && p ? { field: c, direction: p } : null };
  }, m.prototype._refreshAll = function(c, p) {
    for (const [E, T, L] of r)
      for (const A of this.dom.ownerDocument.querySelectorAll(E))
        if (this._owns(A.getAttribute(T))) {
          if ((L === "table" || L === "list") && A.hasAttribute(L === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            q(A, "ashlar-" + L + (p ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(A, L, null, c);
        }
  }, m.prototype._deliverWrites = function() {
    var p;
    if (this._delivering) return;
    this._delivering = !0;
    const c = this;
    Promise.resolve((p = this.findChildren().store) == null ? void 0 : p.settled).then(() => {
      c._delivering = !1, c._destroyed || c._refreshAll(null, !1);
    });
  }, m.prototype._currentRead = function(c) {
    if (this._destroyed || !c.targetEl) return !1;
    const p = this._boundQueries.get(c.targetEl);
    return p && !this._owns(c.targetEl.getAttribute(p.attr)) ? !1 : c.requestId != null ? (p == null ? void 0 : p.requestId) === c.requestId : c.queryGen == null || (p == null ? void 0 : p.queryGen) == null || p.queryGen === c.queryGen;
  }, m.prototype._deliverRows = function(c, p, E, T) {
    const { targetEl: L, kind: A, offset: v, queryGen: w } = c;
    if (this._currentRead(c) && (v == null && q(L, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: w }), this._currentRead(c))) {
      const b = { data: p, total: E, filtered: T, offset: v, queryGen: w };
      (A === "list" || A === "table") && typeof c.search == "string" && (b.search = c.search), q(L, "ashlar-" + A + ":set-data", b);
    }
  }, m.prototype._serveElement = function(c, p, E, T) {
    const L = this.findChildren(), A = L.store, v = this._boundQueries.get(c), w = E || v || {}, b = E ? E.queryGen : void 0, C = w.offset != null && (v == null ? void 0 : v.offset) != null && b === v.queryGen ? v.requestId : ft(), R = r.find(([, , M]) => M === p)[1];
    this._boundQueries.set(c, { ...w, queryGen: b, attr: R, requestId: C });
    const k = vo(w, this._currentQuery()), I = { targetEl: c, kind: p, offset: w.offset, limit: w.limit, queryGen: b, requestId: C };
    (p === "list" || p === "table") && (I.search = k.search);
    const x = () => this._currentRead(I), O = this;
    return Promise.resolve(A == null ? void 0 : A.ready).then(() => {
      if (!x()) return;
      const M = wo(A, L.connector);
      if (p === "table" || p === "list" || p === "chart") {
        if (M === "remote") {
          q(c, "ashlar-" + p + ":set-loading", { loading: !0, queryGen: I.queryGen }), x() && q(L.connectorEl, g(L.connectorEl) + ":request-query", { query: k, meta: I });
          return;
        }
        return M !== "store" ? q(c, "ashlar-" + p + ":set-loading", { loading: !1, queryGen: I.queryGen }) : A.getAll(k).then((N) => O._deliverRows(I, N.data, (T == null ? void 0 : T.total) ?? N.total, (T == null ? void 0 : T.filtered) ?? N.filtered));
      }
      if (p === "options") {
        if (M === "remote") return q(L.connectorEl, g(L.connectorEl) + ":request-query", { query: {}, meta: I });
        if (M === "store") return A.getAll({}).then((N) => x() && q(c, "ashlar-options:set-data", { data: N.data }));
      }
      if (p === "stat") {
        let N = E == null ? void 0 : E.filters;
        if (!N) {
          const B = c.getAttribute("data-ashlar-stat-filter");
          if (B != null && B.includes(":")) {
            const U = B.split(":");
            N = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (M === "remote") return q(L.connectorEl, g(L.connectorEl) + ":request-query", { query: { filters: N }, meta: I });
        if (M === "store") return A.count(N).then((B) => x() && q(c, "ashlar-stat:set-count", { count: B }));
      }
    }).catch((M) => {
      x() && (f(I), O._reportError(p + "-query", M, { targetEl: c, kind: p }));
    });
  };
  function _(c) {
    const p = c._unsubs = [], E = (k, I, x) => {
      k.addEventListener(I, x), p.push(() => k.removeEventListener(I, x));
    };
    E(c.dom, "ashlar-data-store:request-remote-sync", (k) => {
      var x;
      c.refreshMapper();
      const I = c.findChildren();
      I.store && I.connector && q(I.connectorEl, g(I.connectorEl) + ":request-sync", { since: (x = k.detail) == null ? void 0 : x.since, meta: { op: "sync" } });
    });
    const T = (k) => typeof k == "string" || Number.isFinite(k), L = (k) => k && typeof k == "object" && !Array.isArray(k);
    E(c.dom, "ashlar-data-coordinator:request-create", ({ detail: k }) => {
      L(k == null ? void 0 : k.data) && c._fanOutCreate(c.findChildren(), k.data, k.action);
    }), E(c.dom, "ashlar-data-coordinator:request-update", ({ detail: k }) => {
      T(k == null ? void 0 : k.id) && L(k.data) && c._fanOutUpdate(c.findChildren(), k.id, k.data, k.expected_version, k.action);
    }), E(c.dom, "ashlar-data-coordinator:request-delete", ({ detail: k }) => {
      T(k == null ? void 0 : k.id) && c._fanOutDelete(c.findChildren(), k.id);
    }), E(c.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: k }) => {
      Array.isArray(k == null ? void 0 : k.ids) && k.ids.length && k.ids.every(T) && c._fanOutBulkDelete(c.findChildren(), k.ids);
    }), E(c.dom, "ashlar-api-queue:send", (k) => c._onQueueSend(k.detail || {})), E(c.dom, "ashlar-api-queue:failed", (k) => {
      var I;
      return c._reportError("queue-failed", ((I = k == null ? void 0 : k.detail) == null ? void 0 : I.error) || new Error("Queue failed"), (k == null ? void 0 : k.detail) || null);
    }), E(c.dom, "ashlar-data-store:initialized", (k) => {
      var x;
      const I = c.findChildren();
      I.store && !I.store.initializationError && I.connector && !c._noAutosync(I) && !I.store.isSyncing && (!((x = k.detail) != null && x.hasCache) || c._isStale(I)) && q(I.storeEl, "ashlar-data-store:request-force-sync");
    });
    const A = () => {
      const k = c.findChildren();
      k.store && !k.store.initializationError && k.connector && !c._noAutosync(k) && k.store.isInitialized && !k.store.isSyncing && q(k.storeEl, "ashlar-data-store:request-force-sync");
    };
    E(c.dom, "ashlar-websocket-connector:connected", A), E(document, "submit", (k) => c._onFormSubmit(k));
    const v = (k, I, x) => {
      var O;
      c._owns(k.target.getAttribute(x)) && c._serveElement(k.target, I, I === "stat" ? { filters: ((O = k.detail) == null ? void 0 : O.filters) || null } : I === "options" ? null : bo(k.detail || {}), null);
    };
    E(document, "ashlar-table:request-data", (k) => v(k, "table", "data-ashlar-table-source")), E(document, "ashlar-list:request-data", (k) => v(k, "list", "data-ashlar-list-source")), E(document, "ashlar-chart:request-data", (k) => v(k, "chart", "data-ashlar-chart-source")), E(document, "ashlar-options:request-data", (k) => v(k, "options", "data-ashlar-options")), E(document, "ashlar-stat:request-count", (k) => v(k, "stat", "data-ashlar-stat"));
    const w = (k) => {
      c._mutationReceipts.resolve(k.detail), c._refreshAll(null, !1);
    }, b = (k) => {
      c._mutationReceipts.resolve(k.detail), c._deliverWrites();
    };
    E(c.dom, "ashlar-data-store:ready", w), E(c.dom, "ashlar-data-store:created", b), E(c.dom, "ashlar-data-store:updated", b), E(c.dom, "ashlar-data-store:deleted", b), E(c.dom, "ashlar-data-store:mutation-error", (k) => c._mutationReceipts.reject(k.detail)), E(c.dom, "ashlar-data-store:synced", (k) => {
      var I;
      (I = k.detail) != null && I.changed && c._refreshAll(k.detail.meta, !1);
    }), E(c.dom, "ashlar-search:change", (k) => {
      var x;
      k.preventDefault();
      const I = ((x = k.detail) == null ? void 0 : x.term) != null ? k.detail.term : "";
      I !== (c.dom.getAttribute(a) || "") && c.dom.setAttribute(a, I);
    }), E(c.dom, "ashlar-filter:change", (k) => {
      var U;
      k.preventDefault();
      const I = (U = k.detail) == null ? void 0 : U.key;
      if (!I) return;
      const x = (k.detail.values || []).slice(), O = c._currentQuery().filters, M = O[I];
      if (M ? M.length === x.length && M.every((H, W) => H === x[W]) : !x.length) return;
      x.length ? O[I] = x : delete O[I];
      const N = new URLSearchParams();
      Object.keys(O).forEach((H) => O[H].forEach((W) => N.append(H, W)));
      const B = N.toString();
      B ? c.dom.setAttribute(o, B) : c.dom.removeAttribute(o);
    }), E(c.dom, "ashlar-sort:change", (k) => {
      var N, B;
      k.preventDefault();
      const I = (N = k.detail) == null ? void 0 : N.field, x = (B = k.detail) == null ? void 0 : B.direction, O = I && x && x !== "none" ? { field: I, direction: x } : null, M = c._currentQuery().sort;
      !M && !O || M && O && M.field === O.field && M.direction === O.direction || (O ? (c.dom.setAttribute(u, O.field), c.dom.setAttribute(i, O.direction)) : (c.dom.removeAttribute(u), c.dom.removeAttribute(i)));
    });
    const S = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), C = c.findChildren().connectorEl;
    if (C) {
      const k = g(C);
      S.add(k), E(c.dom, k + ":connected", A);
    }
    const R = () => {
      const k = c.findChildren().store;
      (!k || k.initializationError) && c._refreshAll(null, !1);
    };
    S.forEach((k) => {
      E(c.dom, k + ":fetched", (I) => c._reconcileServerFetch(I.detail).catch((x) => {
        var M;
        const O = (M = I.detail) == null ? void 0 : M.meta;
        if (O != null && O.kind) {
          if (!c._currentRead(O)) return;
          f(O);
        }
        c._reportError("connector-fetch", x, O);
      })), E(c.dom, k + ":created", (I) => c._reconcileServerMutation("create", I.detail)), E(c.dom, k + ":updated", (I) => c._reconcileServerMutation("update", I.detail)), E(c.dom, k + ":deleted", (I) => c._reconcileServerMutation("ack", I.detail)), E(c.dom, k + ":bulk-deleted", (I) => c._reconcileServerMutation("ack", I.detail)), E(c.dom, k + ":created", R), E(c.dom, k + ":updated", R), E(c.dom, k + ":deleted", R), E(c.dom, k + ":bulk-deleted", R), E(c.dom, k + ":error", (I) => c._reconcileServerMutation("error", I.detail));
    });
  }
  m.prototype._onQueueSend = function(c) {
    this.refreshMapper();
    const p = this.findChildren();
    if (!p.connector || !p.queue) return;
    const E = c.meta || {}, T = g(p.connectorEl), L = c.idempotencyKey || c.entryId, A = {
      create: () => q(p.connectorEl, T + ":request-create", { data: c.payload, url: E.action || null, idempotencyKey: L, meta: { entryId: c.entryId, queued: !0, op: "create", tempId: E.tempId } }),
      update: () => q(p.connectorEl, T + ":request-update", { id: c.targetId, data: c.payload, expected_version: c.expectedVersion, url: E.action || null, idempotencyKey: L, meta: { entryId: c.entryId, queued: !0, op: "update", id: c.targetId } }),
      delete: () => q(p.connectorEl, T + ":request-delete", { id: c.targetId, idempotencyKey: L, meta: { entryId: c.entryId, queued: !0, op: "delete", id: c.targetId } }),
      "bulk-delete": () => {
        var v;
        return q(p.connectorEl, T + ":request-bulk-delete", { ids: ((v = c.payload) == null ? void 0 : v.ids) || [], idempotencyKey: L, meta: { entryId: c.entryId, queued: !0, op: "bulk-delete", bulkKey: E.bulkKey } });
      }
    };
    A[c.op] && A[c.op]();
  }, m.prototype._onFormSubmit = function(c) {
    const p = c.target;
    if (c.defaultPrevented) return;
    const E = p.hasAttribute(n) ? p.getAttribute(n) : null;
    if (E === null || (E ? !this._owns(E) : p.closest("[" + t + "]") !== this.dom)) return;
    const T = Wr(p);
    if (T !== "POST" && T !== "PUT" && T !== "PATCH") return;
    c.preventDefault();
    const L = Pn(p);
    delete L._method, delete L._token;
    const A = L.id, v = L.expected_version, w = p.getAttribute("action") || "", b = this.findChildren();
    delete L.id, delete L.expected_version, T === "POST" ? this._fanOutCreate(b, L, w) : this._fanOutUpdate(b, A, L, v, w);
  };
  function f({ targetEl: c, kind: p, offset: E, queryGen: T }) {
    p !== "table" && p !== "list" && p !== "chart" || (E != null && q(c, "ashlar-" + p + ":page-failed", { offset: E, queryGen: T }), q(c, "ashlar-" + p + ":set-loading", { loading: !1, queryGen: T }));
  }
  m.prototype._reconcileServerFetch = async function(c) {
    if (!c) return;
    const p = c.meta || {}, E = this.findChildren(), T = c.data;
    if (p.kind && !this._currentRead(p)) return;
    this.refreshMapper();
    const L = Array.isArray(T) ? T : (T == null ? void 0 : T.data) || [];
    if (!Array.isArray(L)) return;
    const A = Array.isArray(T == null ? void 0 : T.deleted) ? T.deleted : [], v = Array.isArray(T) ? Math.floor(Date.now() / 1e3) : (T == null ? void 0 : T.synced_at) ?? (T == null ? void 0 : T.since) ?? Math.floor(Date.now() / 1e3), w = L.map((I) => this.mapper.ingress(I)), b = !E.store || E.store.initializationError;
    if (b && !p.kind) return;
    if (!p.kind) return q(E.storeEl, "ashlar-data-store:request-apply-sync", {
      records: w,
      deletedIds: A,
      syncedAt: v,
      meta: { total: c.total, filtered: c.filtered }
    });
    const { targetEl: S, kind: C } = p;
    let R = w;
    b || q(E.storeEl, "ashlar-data-store:request-apply-query", {
      records: w,
      meta: { total: c.total },
      respondWith: (I) => {
        R = I;
      }
    });
    const k = await R;
    if (this._currentRead(p))
      if (C === "table" || C === "list" || C === "chart")
        this._deliverRows({ ...p, offset: c.offset ?? p.offset }, k, c.total ?? k.length, c.filtered ?? k.length);
      else if (C === "options") {
        const I = b ? k : (await E.store.getAll({})).data;
        this._currentRead(p) && q(S, "ashlar-options:set-data", { data: I });
      } else C === "stat" && q(S, "ashlar-stat:set-count", { count: c.filtered ?? c.total ?? w.length });
  }, m.prototype._reconcileServerMutation = function(c, p) {
    var L;
    if (!p) return;
    const E = this.findChildren(), T = p.meta || {};
    if (c === "create") {
      if (!p.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), T);
      const A = this.mapper.ingress(p.record);
      (E.storeEl ? this._requestStoreMutation(E, "update", { id: T.tempId, data: A }) : Promise.resolve()).then(() => {
        !this._destroyed && T.queued && E.queue && q(E.queueEl, "ashlar-api-queue:resolve-create", { entryId: T.entryId, oldKey: T.tempId, newId: A.id });
      }).catch((v) => this._reportError("create-reconcile", v, T));
    } else if (c === "update") {
      const A = p.record ? this.mapper.ingress(p.record) : null;
      (E.storeEl && A ? this._requestStoreMutation(E, "update", { id: T.id, data: A }) : Promise.resolve()).then(() => {
        !this._destroyed && T.queued && E.queue && q(E.queueEl, "ashlar-api-queue:ack", { entryId: T.entryId });
      }).catch((v) => this._reportError("update-reconcile", v, T));
    } else if (c === "ack")
      T.queued && E.queue && q(E.queueEl, "ashlar-api-queue:ack", { entryId: T.entryId });
    else if (c === "error") {
      const A = p.status || ((L = p.error) == null ? void 0 : L.status) || 0;
      if (T.kind)
        return this._currentRead(T) ? (f(T), this._reportError("connector-error", p.error || p, T)) : void 0;
      T.queued && E.queue && q(E.queueEl, "ashlar-api-queue:nack", { entryId: T.entryId, reason: A === 401 || A === 419 ? "auth" : A === 0 || A >= 500 ? "retry" : "drop" }), E.storeEl && (q(E.storeEl, "ashlar-data-store:request-sync-failed", { error: p.error || p, status: A }), T.queued || (T.op === "update" && T.snapshot ? q(E.storeEl, "ashlar-data-store:request-update", { id: T.id, data: T.snapshot }) : T.op === "create" && T.tempId ? q(E.storeEl, "ashlar-data-store:request-delete", { id: T.tempId }) : T.op === "delete" && T.snapshot && q(E.storeEl, "ashlar-data-store:request-create", { tempId: T.id, data: T.snapshot }))), this._reportError("connector-error", p.error || p, T);
    }
  }, m.prototype.destroy = function() {
    var c;
    if (this.dom[e]) {
      for (this._destroyed = !0; (c = this._unsubs) != null && c.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function y(c, p) {
    const E = c[e];
    if (E) {
      if (p === "data-ashlar-data-coordinator-mapper") E.refreshMapper();
      else if (p === a || p === o || p === u || p === i) {
        if (p === a) {
          const T = c.getAttribute(a) || "";
          c.hasAttribute("data-ashlar-search") && c.getAttribute("data-ashlar-search") !== T && c.setAttribute("data-ashlar-search", T);
        }
        E._queueQueryRefresh();
      }
    }
  }
  const h = j(t, e, m, "ashlar-data-coordinator", {
    attributes: d
  });
  h.init = h;
})();
const Eo = "ashlar_api_queue", So = 2, tt = "outbox", ot = "_queue_meta";
function ct(t, e) {
  return t.error || new Error(e);
}
function Kt(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function Nr(t) {
  return "seq:" + t;
}
function ke(t) {
  return "paused:" + t;
}
function Pr(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function To(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function ko(t, e, n, a) {
  const o = /* @__PURE__ */ new Map(), u = [], i = [];
  for (const d of t || [])
    o.has(d.chainKey) || o.set(d.chainKey, []), o.get(d.chainKey).push(d);
  return o.forEach((d, s) => {
    d.sort((l, g) => l.seq - g.seq);
    const r = d[0];
    if (!(!r || r.status === "failed")) {
      if (r.status === "inflight" && (r.leaseUntil || 0) > a) {
        i.push({ chainKey: s, at: r.leaseUntil });
        return;
      }
      if ((r.nextAttemptAt || 0) > a) {
        i.push({ chainKey: s, at: r.nextAttemptAt });
        return;
      }
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = a + n, r.updatedAt = a, u.push(r);
    }
  }), { entries: u, wakeups: i };
}
function Co(t, e, n, a, o) {
  const u = [], i = [];
  for (const d of t || []) {
    if (d.entryId === e) {
      i.push(d.entryId);
      continue;
    }
    d.chainKey === n && (d.chainKey = a, d.targetId === n && (d.targetId = a), d.meta && d.meta.id === n && (d.meta.id = a), d.meta && typeof d.meta.action == "string" && (d.meta.action = To(d.meta.action, n, a)), d.updatedAt = o, u.push(d));
  }
  return { changed: u, deleted: i };
}
class Lo {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || Eo, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, So);
      a.onupgradeneeded = (o) => {
        const u = o.target.result;
        let i;
        u.objectStoreNames.contains(tt) ? i = o.target.transaction.objectStore(tt) : i = u.createObjectStore(tt, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), u.objectStoreNames.contains(ot) || u.createObjectStore(ot, { keyPath: "key" });
      }, a.onerror = () => n(ct(a, "Queue database open failed")), a.onsuccess = (o) => {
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
      a.onsuccess = () => e(), a.onerror = () => n(ct(a, "Queue database delete failed")), a.onblocked = () => n(new Error("Queue database delete blocked"));
    }) : Promise.resolve();
  }
  allForScope(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(tt, "readonly").objectStore(tt).index("by_scope_seq").getAll(Kt(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => o(ct(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((o, u) => {
      const i = a.transaction([ot, tt], "readwrite"), d = i.objectStore(ot), s = i.objectStore(tt), r = Nr(e);
      let l = null;
      const g = (_) => {
        const f = _ + 1;
        l = {
          entryId: this.uuid(),
          scope: e,
          chainKey: n.chainKey,
          seq: f,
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
        }, d.put({ key: r, value: f }), s.put(l);
      }, m = d.get(r);
      m.onerror = () => u(ct(m, "Queue sequence read failed")), m.onsuccess = () => {
        const _ = m.result;
        if (_ && typeof _.value == "number") {
          g(_.value);
          return;
        }
        const f = s.index("by_scope_seq").getAll(Kt(this.keyRange, e));
        f.onerror = () => u(ct(f, "Queue sequence migration failed")), f.onsuccess = () => {
          const y = (f.result || []).reduce((h, c) => Math.max(h, c.seq || 0), 0);
          g(y);
        };
      }, i.oncomplete = () => o(l), i.onerror = () => u(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => u(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((o) => o ? new Promise((u, i) => {
      const d = o.transaction(tt, "readwrite"), s = d.objectStore(tt), r = s.index("by_scope_seq").getAll(Kt(this.keyRange, e)), l = this.now();
      let g = { entries: [], wakeups: [] };
      r.onerror = () => i(ct(r, "Queue claim read failed")), r.onsuccess = () => {
        g = ko(r.result || [], n, a, l);
        for (const m of g.entries) s.put(m);
      }, d.oncomplete = () => u(g), d.onerror = () => i(d.error || new Error("Queue claim transaction failed")), d.onabort = () => i(d.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, o) => (o.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, o) {
    o = o || {};
    const u = o.maxAttempts || 8, i = o.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((d) => d ? new Promise((s, r) => {
      const l = d.transaction([tt, ot], "readwrite"), g = l.objectStore(tt), m = l.objectStore(ot), _ = g.get(n);
      let f = null;
      _.onerror = () => r(ct(_, "Queue nack read failed")), _.onsuccess = () => {
        const y = _.result;
        if (!(!y || y.scope !== e)) {
          if (a === "drop") {
            g.delete(y.entryId), f = { status: "dropped", entry: y };
            return;
          }
          if (Pr(y), y.updatedAt = this.now(), a === "auth") {
            y.status = "pending", g.put(y), m.put({ key: ke(e), value: "auth" }), f = { status: "auth", entry: y };
            return;
          }
          if (a === "retry") {
            if (y.attempts = (y.attempts || 0) + 1, y.attempts >= u) {
              y.status = "failed", y.nextAttemptAt = 0, g.put(y), f = { status: "failed", entry: y };
              return;
            }
            const h = i[Math.min(y.attempts - 1, i.length - 1)];
            y.status = "pending", y.nextAttemptAt = this.now() + h, g.put(y), f = { status: "retry", entry: y, delay: h };
          }
        }
      }, l.oncomplete = () => s(f), l.onerror = () => r(l.error || new Error("Queue nack transaction failed")), l.onabort = () => r(l.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, o) {
    return this._remapTransaction(e, n, a, o);
  }
  _remapTransaction(e, n, a, o) {
    return this.open().then((u) => u ? new Promise((i, d) => {
      const s = u.transaction(tt, "readwrite"), r = s.objectStore(tt), l = r.index("by_scope_seq").getAll(Kt(this.keyRange, e));
      let g = { changed: [], deleted: [] };
      l.onerror = () => d(ct(l, "Queue remap read failed")), l.onsuccess = () => {
        g = Co(l.result || [], n, a, o, this.now());
        for (const m of g.deleted) r.delete(m);
        for (const m of g.changed) r.put(m);
      }, s.oncomplete = () => i(g.changed), s.onerror = () => d(s.error || new Error("Queue remap transaction failed")), s.onabort = () => d(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const u = n.transaction(tt, "readwrite"), i = u.objectStore(tt), d = i.index("by_scope_seq").getAll(Kt(this.keyRange, e));
      let s = 0;
      d.onerror = () => o(ct(d, "Queue failed-entry read failed")), d.onsuccess = () => {
        for (const r of d.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), Pr(r), i.put(r), s++);
      }, u.oncomplete = () => a(s), u.onerror = () => o(u.error || new Error("Queue failed-entry reset failed")), u.onabort = () => o(u.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, o) => {
      const i = n.transaction(ot, "readonly").objectStore(ot).get(ke(e));
      i.onsuccess = () => {
        const d = i.result ? i.result.value : !1;
        a(d || !1);
      }, i.onerror = () => o(ct(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((o, u) => {
          const i = a.transaction(ot, "readwrite"), d = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(ot).put({ key: ke(e), value: d }), i.oncomplete = () => o(), i.onerror = () => u(i.error || new Error("Queue pause-state write failed")), i.onabort = () => u(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, o) => {
          const u = n.transaction([tt, ot], "readwrite"), d = u.objectStore(tt).index("by_scope_seq").openCursor(Kt(this.keyRange, e));
          d.onsuccess = (s) => {
            const r = s.target.result;
            r && (r.delete(), r.continue());
          }, d.onerror = () => o(ct(d, "Queue clear failed")), u.objectStore(ot).delete(Nr(e)), u.objectStore(ot).delete(ke(e)), u.oncomplete = () => a(), u.onerror = () => o(u.error || new Error("Queue clear transaction failed")), u.onabort = () => o(u.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((o) => o ? new Promise((u, i) => {
      const d = o.transaction(tt, "readwrite"), s = d.objectStore(tt), r = s.get(n);
      let l = null;
      r.onerror = () => i(ct(r, "Queue entry read failed")), r.onsuccess = () => {
        const g = r.result;
        !g || g.scope !== e || (l = a(g, s));
      }, d.oncomplete = () => u(l), d.onerror = () => i(d.error || new Error("Queue entry transaction failed")), d.onabort = () => i(d.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, o = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function u(r) {
    const l = r[e];
    l && l._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: u, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, d = new Lo({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: ft
  });
  function s(r) {
    this.dom = r, r[e] = this;
    const l = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (l ? l.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = ft(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const g = this;
    return d.open().then((m) => m ? d.getPaused(g.scope) : (K("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((m) => {
      if (g._paused = !!m, g._paused) {
        const _ = typeof m == "string" ? m : "auth";
        q(g.dom, "ashlar-api-queue:paused", { reason: _, restored: !0 });
      }
      return g._emitPendingCount();
    }).then(() => g._drain()).catch((m) => {
      console.error("[ashlar-api-queue] Initialization failed:", m), q(g.dom, "ashlar-api-queue:error", { operation: "initialize", error: m });
    }), this;
  }
  s.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, s.prototype._emitPendingCount = function() {
    const r = this;
    return d.allForScope(r.scope).then((l) => (q(r.dom, "ashlar-api-queue:pending-count", { count: l.length, scope: r.scope }), l.length === 0 && q(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), l));
  }, s.prototype._clearTimer = function(r) {
    const l = this._timers.get(r);
    l && (clearTimeout(l), this._timers.delete(r));
  }, s.prototype._scheduleTimer = function(r, l) {
    const g = Math.max(0, l), m = this._timers.get(r);
    m && clearTimeout(m);
    const _ = this, f = setTimeout(() => {
      _._timers.delete(r), _._drain();
    }, g);
    this._timers.set(r, f);
  }, s.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = d.claimReady(r.scope, r._workerId, o).then((l) => {
      for (const g of l.wakeups)
        r._scheduleTimer(g.chainKey, g.at - Date.now());
      for (const g of l.entries)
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
    }).catch((l) => {
      console.error("[ashlar-api-queue] Drain failed:", l), q(r.dom, "ashlar-api-queue:error", { operation: "drain", error: l });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, s.prototype._onEnqueue = function(r) {
    const l = this;
    return d.enqueue(l.scope, r.detail || {}).then((g) => {
      if (g)
        return l._emitPendingCount().then((m) => (q(l.dom, "ashlar-api-queue:enqueued", {
          entryId: g.entryId,
          chainKey: g.chainKey,
          count: m.length
        }), l._drain()));
    }).catch((g) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "enqueue", error: g });
    });
  }, s.prototype._onAck = function(r) {
    const l = this, g = r.detail || {};
    return d.ack(l.scope, g.entryId).then(() => l._emitPendingCount()).then(() => l._drain()).catch((m) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "ack", entryId: g.entryId, error: m });
    });
  }, s.prototype._onNack = function(r) {
    const l = this, g = r.detail || {};
    return d.nack(l.scope, g.entryId, g.reason, {
      maxAttempts: a,
      backoff: n
    }).then((m) => {
      if (m)
        return m.status === "failed" ? q(l.dom, "ashlar-api-queue:failed", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey,
          attempts: m.entry.attempts
        }) : m.status === "retry" ? l._scheduleTimer(m.entry.chainKey, m.delay) : m.status === "auth" && (l._paused = !0, q(l.dom, "ashlar-api-queue:paused", { reason: "auth" }), q(l.dom, "ashlar-api-queue:auth-required", {
          entryId: m.entry.entryId,
          chainKey: m.entry.chainKey
        })), l._emitPendingCount().then(() => {
          if (m.status === "dropped") return l._drain();
        });
    }).catch((m) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "nack", entryId: g.entryId, error: m });
    });
  }, s.prototype._onRemap = function(r) {
    const l = this, g = r.detail || {};
    return d.remap(l.scope, g.oldKey, g.newId).catch((m) => {
      q(l.dom, "ashlar-api-queue:error", { operation: "remap", error: m });
    });
  }, s.prototype._onResolveCreate = function(r) {
    const l = this, g = r.detail || {};
    return d.resolveCreate(l.scope, g.entryId, g.oldKey, g.newId).then(() => l._emitPendingCount()).then(() => l._drain()).catch((m) => {
      q(l.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: g.entryId,
        error: m
      });
    });
  }, s.prototype._onResume = function() {
    const r = this;
    return d.setPaused(r.scope, !1).then(() => (r._paused = !1, q(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "resume", error: l });
    });
  }, s.prototype._onPause = function() {
    const r = this;
    return d.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, q(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "pause", error: l });
    });
  }, s.prototype._onDrain = function() {
    const r = this;
    return d.resetFailed(r.scope).then(() => {
      const l = r._drainPromise;
      return l ? l.then(() => r._drain()) : r._drain();
    }).catch((l) => {
      q(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: l });
    });
  }, s.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((l) => clearTimeout(l)), r._timers.clear(), d.clear(r.scope).then(() => {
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
  }, j(t, e, s, "ashlar-api-queue", {
    attributes: i
  });
})();
function ri(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function jt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function xo(t, e, n) {
  const a = ri(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
}
function Ro(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function Io(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function qo(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", o = e.yField || "value", u = e.includeZero !== !1, i = xo(e.padding, n.width, n.height), d = Array.isArray(t) ? t : [], s = [];
  for (let T = 0; T < d.length; T++) {
    const L = d[T] || {}, A = ri(L[o]);
    A !== null && s.push({
      record: L,
      sourceIndex: T,
      label: L[a] == null ? String(T + 1) : String(L[a]),
      value: A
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
  for (let T = 1; T < s.length; T++)
    s[T].value < r && (r = s[T].value), s[T].value > l && (l = s[T].value);
  let g = r, m = l;
  u && (g = Math.min(0, g), m = Math.max(0, m)), g === m && (m === 0 ? m = 1 : m > 0 ? g = 0 : m = 0);
  const _ = Math.max(1, n.width - i * 2), f = Math.max(1, n.height - i * 2), y = m - g, h = n.y + n.height - i - (0 - g) / y * f, c = [];
  for (let T = 0; T < s.length; T++) {
    const L = s[T], A = s.length === 1 ? 0.5 : T / (s.length - 1), v = n.x + i + A * _, w = n.y + n.height - i - (L.value - g) / y * f;
    c.push({
      record: L.record,
      sourceIndex: L.sourceIndex,
      label: L.label,
      value: L.value,
      x: v,
      y: w,
      pointString: jt(v) + "," + jt(w)
    });
  }
  const p = c.map((T) => T.pointString).join(" ");
  let E = "";
  if (c.length > 0) {
    const T = c[0], L = c[c.length - 1], A = jt(T.x) + "," + jt(h), v = jt(L.x) + "," + jt(h);
    E = A + " " + p + " " + v;
  }
  return {
    points: c,
    linePoints: p,
    areaPoints: E,
    count: c.length,
    min: r,
    max: l,
    domainMin: g,
    domainMax: m,
    baselineY: h
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const l = r[e];
    l && l.requestData();
  }
  function o(r) {
    const l = r[e];
    l && l._render();
  }
  const u = {
    "data-ashlar-chart": { prop: "name", type: "string", read: Q, fallback: "", effect: o, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: o, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: o, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: o, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: o, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: o, description: "Forces Y axis scale to start at zero" }
  }, i = J(u);
  function d(r, l) {
    r && (r.textContent = l);
  }
  function s(r) {
    this.dom = r, Y(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const l = this;
    return this._onSetData = function(g) {
      const m = g.detail || {};
      l._data = Array.isArray(m.data) ? m.data : [], l.isLoaded = !0, l._setLoading(!1), l._render();
    }, this._onSetLoading = function(g) {
      l._setLoading(!!(g.detail && g.detail.loading));
    }, this._onRefresh = function() {
      l.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), l = r === null ? NaN : Number(r), g = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(l) && l >= 0 ? l : 16,
      type: g === "area" || g === "polygon" ? "area" : "line",
      viewBox: this.plot && Ro(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, s.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const l = this.name + "-label", g = '[data-ashlar-template="' + l + '"]';
    if (!this.dom.querySelector(g) && !document.querySelector(g)) return;
    const m = it(this.dom, l, "ashlar-chart");
    if (!m) return;
    const _ = Z(this.dom);
    for (const f of r.points) {
      const y = m.cloneNode(!0);
      Un(y, {
        label: f.label,
        value: nt(f.value, _)
      }), this.labels.appendChild(y);
    }
  }, s.prototype._render = function() {
    const r = this._readOptions(), l = qo(this._data, r);
    this.model = l, this.line && (this.line.setAttribute("points", l.linePoints), this.line.toggleAttribute("hidden", l.count === 0)), this.area && (this.area.setAttribute("points", l.areaPoints), this.area.toggleAttribute("hidden", l.count === 0 || r.type !== "area"));
    const g = l.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", g), this.empty && this.empty.toggleAttribute("hidden", !g);
    const m = Z(this.dom);
    d(this.minimum, nt(l.min, m)), d(this.maximum, nt(l.max, m)), d(this.count, nt(l.count, m)), this._renderLabels(l), q(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: l.count,
      min: l.min,
      max: l.max
    });
  }, s.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, q(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: Io(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, j(t, e, s, "ashlar-chart", {
    attributes: u
  });
})();
(function() {
  const t = "data-ashlar-options", e = "ashlarOptions";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-options": { prop: "_storeName", type: "string", read: Q, fallback: "", description: "Store or coordinator addressing to populate options from" },
    "data-ashlar-options-value": { prop: "_valueField", type: "string", read: Q, fallback: "id", description: "Field name used for option value attribute" },
    "data-ashlar-options-label": { prop: "_labelField", type: "string", read: Q, fallback: "name", description: "Field name used for option visible label text" }
  }, a = J(n);
  function o(u) {
    this.dom = u, Y(this, u, a);
    const i = this;
    return this._onSetData = function(d) {
      d.detail && i._rebuild(d.detail.data || []);
    }, u.addEventListener("ashlar-options:set-data", this._onSetData), q(u, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  o.prototype._rebuild = function(u) {
    const i = this.dom, d = this._valueField, s = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, l = i.querySelectorAll("option");
    for (let m = l.length - 1; m >= 0; m--)
      l[m].value !== "" && i.removeChild(l[m]);
    for (let m = 0; m < u.length; m++) {
      const _ = u[m], f = document.createElement("option");
      f.value = String(_[d]), f.textContent = _[s] != null ? _[s] : "", i.appendChild(f);
    }
    const g = i.options;
    for (let m = 0; m < g.length; m++)
      if (g[m].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, j(t, e, o, "ashlar-options", {
    attributes: n
  });
})();
function Do(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const o = {};
  return o[n] = [a], o;
}
function Oo(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: Q, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: Q, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, a = J(n);
  function o(u) {
    return this.dom = u, Y(this, u, a), this._onSetCount = function(i) {
      u.textContent = Oo(i.detail && i.detail.count), u.classList.remove("is-loading");
    }, u.addEventListener("ashlar-stat:set-count", this._onSetCount), q(u, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: Do(this._filterRaw)
    }), this;
  }
  o.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, j(t, e, o, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  let u = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), d = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), s = "ashlar_icon:", r = "ashlar_icon:v", l = "1";
  function g() {
    try {
      if (localStorage.getItem(r) !== l) {
        for (let p = localStorage.length - 1; p >= 0; p--) {
          const E = localStorage.key(p);
          E && E.indexOf(s) === 0 && localStorage.removeItem(E);
        }
        localStorage.setItem(r, l);
      }
    } catch {
    }
  }
  g();
  function m() {
    return u || (u = document.getElementById(t), u || (u = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u.id = t, u.setAttribute("hidden", ""), u.setAttribute("aria-hidden", "true"), u.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(u, document.body.firstChild))), u;
  }
  function _(p) {
    return p.indexOf(n) === 0 ? d + "/" + p.slice(n.length) + ".svg" : i + "/" + p.slice(e.length) + ".svg";
  }
  function f(p, E) {
    const T = E.match(/viewBox="([^"]+)"/), L = T ? T[1] : "0 0 24 24", A = E.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), v = A ? A[1].trim() : "", w = E.match(/<svg([^>]*)>/i), b = w ? w[1] : "", S = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    S.id = p, S.setAttribute("viewBox", L), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(C) {
      const R = b.match(new RegExp(C + '="([^"]*)"'));
      R && S.setAttribute(C, R[1]);
    }), S.innerHTML = v, m().querySelector("defs").appendChild(S);
  }
  function y(p) {
    if (a.has(p) || o.has(p)) return;
    if (p.indexOf(n) === 0 && !d) {
      K("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", p);
      return;
    }
    const E = p.slice(1);
    try {
      const L = localStorage.getItem(s + E);
      if (L) {
        f(E, L), a.add(p);
        return;
      }
    } catch {
    }
    o.add(p);
    const T = _(p);
    fetch(T).then(function(L) {
      if (!L.ok) throw new Error(L.status);
      return L.text();
    }).then(function(L) {
      f(E, L), a.add(p), o.delete(p);
      try {
        localStorage.setItem(s + E, L);
      } catch {
      }
    }).catch(function(L) {
      console.error("[ashlar-icon] Fetch failed for:", E, L), o.delete(p);
    });
  }
  function h(p) {
    const E = 'use[href^="' + e + '"], use[href^="' + n + '"]', T = p.querySelectorAll ? p.querySelectorAll(E) : [];
    if (p.matches && p.matches(E)) {
      const L = p.getAttribute("href");
      L && y(L);
    }
    Array.prototype.forEach.call(T, function(L) {
      const A = L.getAttribute("href");
      A && y(A);
    });
  }
  function c() {
    h(document), gt(function() {
      fe({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(p) {
          h(p);
        }
      }), Pt(["href"], function(p) {
        if ((p.tagName ? p.tagName.toLowerCase() : "") === "use") {
          const T = p.getAttribute("href");
          T && (T.indexOf(e) === 0 || T.indexOf(n) === 0) && y(T);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", c) : c();
})();
const Jn = /* @__PURE__ */ new Set([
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
function Mo(t, e) {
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
function No(t, e = Jn) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const o = Math.max(3, Math.floor(t.length * 0.4));
  for (const u of e) {
    if (Math.abs(t.length - u.length) > 3 || Math.abs(t.length - u.length) >= a) continue;
    const i = Mo(t, u);
    i < a && (a = i, n = u);
  }
  return a <= o ? n : null;
}
function ai(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Po(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let u = 0; u < o.length; u++) {
    const i = o[u];
    if (i.attributes)
      for (let d = 0; d < i.attributes.length; d++) {
        const s = i.attributes[d];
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
          e.getElementById(r) || e.querySelector("#" + ai(r)) || a.push({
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
function Fo(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let u = 0; u < o.length; u++) {
    const i = o[u];
    if (i.attributes)
      for (let d = 0; d < i.attributes.length; d++) {
        const s = i.attributes[d];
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
          const g = ai(l), m = e.querySelector(`[data-ashlar-data-store="${g}"], [data-ashlar-store="${g}"]`), _ = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(l);
          !m && !_ && a.push({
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
function Bo(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const o = /* @__PURE__ */ new Map();
  for (let u = 0; u < a.length; u++) {
    const i = a[u], d = (i.getAttribute("data-ashlar-data-store") || "").trim();
    d && (o.has(d) || o.set(d, []), o.get(d).push(i));
  }
  for (const [u, i] of o.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: u,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${u}". Store names must be unique across the document.`
    });
  return n;
}
function Uo(t = typeof document < "u" ? document : null, e = Jn) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], o = [n, ...n.querySelectorAll("*")];
  for (let u = 0; u < o.length; u++) {
    const i = o[u];
    if (i.attributes)
      for (let d = 0; d < i.attributes.length; d++) {
        const s = i.attributes[d];
        if (!s.name.startsWith("data-ashlar-") || e.has(s.name)) continue;
        const r = No(s.name, e);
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
  const n = e.validAttributes || Jn, a = Po(t), o = Fo(t), u = Bo(t), i = Uo(t, n), d = [
    ...a,
    ...o,
    ...u,
    ...i
  ];
  if (!e.silent)
    for (let s = 0; s < d.length; s++)
      console.warn(d[s].message);
  return {
    idIssues: a,
    storeIssues: o,
    uniquenessIssues: u,
    spellingIssues: i,
    total: d.length
  };
}
let hn = null;
function Ce(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !We()) return;
  clearTimeout(hn);
  const a = () => {
    hn = setTimeout(() => {
      hn = null;
      const o = Dn(t);
      n && n(o);
    }, e);
  };
  if (ea() > 0) return lt(a);
  a();
}
function Ho(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Dt = [];
function zo() {
  Dt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Dt.push(document.body);
}
function ii(t) {
  if (t === window || t === document)
    return Dt.indexOf(document.body) !== -1;
  for (let e = 0; e < Dt.length; e++)
    if (Dt[e].contains(t)) return !0;
  return !1;
}
function Wo(t, e, n, a) {
  ii(n) && Ho(t, e, n, a);
}
function On() {
  zo(), ci(Dt.length > 0 ? Wo : null, Dt.length > 0 ? ii : null);
}
function Fr() {
  On();
}
function Ko() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, gt(function() {
    On(), Pt(["data-ashlar-debug"], On);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  Ko();
  function a(u) {
    return this.dom = u, Ce(u), Fr(), this;
  }
  a.prototype.verify = function(u, i) {
    return Dn(u || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], Fr();
  };
  const o = j(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (u) => Ce(u),
    onSubtreeChange: (u) => Ce(u)
  });
  o.verify = function(u, i) {
    return Dn(u || document, i);
  }, o.schedule = function(u, i, d) {
    return Ce(u || document, i, d);
  };
})();
