function cr() {
  return typeof window > "u" ? !1 : window.Ashlar && window.Ashlar.debug === !0 ? !0 : !!(window.Ashlar && window.Ashlar._debugSink);
}
function xe() {
  return cr() ? !0 : typeof document < "u" && document.body ? document.body.hasAttribute("data-ashlar-debug") || document.body.querySelector("[data-ashlar-debug]") !== null : !1;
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
function Sa(t, e) {
  window.Ashlar = window.Ashlar || {}, window.Ashlar._debugSink = t, window.Ashlar._debugIsContained = e || null, window.Ashlar._refreshAttrFilter && window.Ashlar._refreshAttrFilter();
}
function Ta(t) {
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
function G(t, e, n) {
  const a = n || {};
  window.Ashlar._debugSink && window.Ashlar._debugSink("event", e, t, a);
  const d = new CustomEvent(e, {
    bubbles: !0,
    cancelable: !0,
    detail: a
  });
  return t.dispatchEvent(d), d;
}
function dr(t, e, n) {
  t._applyFilterAndSort(), t._vStart = -1, t._vEnd = -1, t._render(), t._updateFooter(), t._queryGen = (t._queryGen ?? 0) + 1;
  const a = {
    queryGen: t._queryGen,
    sort: t.currentSort,
    filters: t.currentFilters,
    search: t.currentSearch
  };
  a[n] = t.name, I(t.dom, e, a);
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
function ka(t) {
  if (!t) return !1;
  if (typeof t.closest == "function")
    return !!t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const e = String(t.tagName || "").toLowerCase();
  return e === "input" || e === "textarea" || e === "select" || !!t.isContentEditable;
}
function fn(t) {
  return !!(!t || t.disabled || typeof t.getAttribute == "function" && t.getAttribute("aria-disabled") === "true" || typeof t.closest == "function" && t.closest("[inert]"));
}
function Ca(t, e) {
  return !t || !document.contains(t) || fn(t) || e && typeof t[e] != "function" ? !1 : ee(t);
}
const La = /* @__PURE__ */ new Set(["href", "src", "action", "formaction", "xlink:href", "poster", "data"]), xa = /^(?:https?|mailto|tel):/i, qa = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i, Ia = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
function qe(t) {
  if (!t || typeof t != "string") return !1;
  const e = t.trim().toLowerCase();
  return e.startsWith("on") || e === "srcdoc";
}
function Ie(t) {
  return !t || typeof t != "string" ? !1 : La.has(t.trim().toLowerCase());
}
function Nt(t, e) {
  if (t == null) return !0;
  const n = String(t).replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!n || !Ia.test(n) || xa.test(n)) return !0;
  const a = e ? String(e).trim().toLowerCase() : "";
  return !!((a === "src" || a === "poster") && qa.test(n));
}
function ur(t, e) {
  if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey || t.button !== 0 || !e) return !1;
  const n = e.getAttribute("href");
  return !(!n || !Nt(n, "href") || e.getAttribute("target") === "_blank" || e.hasAttribute("download") || n.startsWith("mailto:") || n.startsWith("tel:") || n === "#" || n.startsWith("#") || e.hostname && e.hostname !== window.location.hostname);
}
function vt(t) {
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
function hr(t) {
  const e = t.querySelector('input[name="_method"]');
  return ((e && e.value !== "" ? e.value : t.method) || "").toUpperCase();
}
function pn(t, e) {
  const n = !!(e && e.typed), a = e && e.exclude, d = {}, c = t.elements, i = {};
  if (n)
    for (let o = 0; o < c.length; o++) {
      const s = c[o];
      s.name && s.type === "checkbox" && !s.disabled && (i[s.name] = (i[s.name] || 0) + 1);
    }
  for (let o = 0; o < c.length; o++) {
    const s = c[o];
    if (!(!s.name || s.disabled || s.type === "file" || s.type === "submit" || s.type === "button") && !(a && s.matches && s.matches(a)))
      if (s.type === "checkbox")
        n && i[s.name] === 1 ? d[s.name] = s.checked : (d[s.name] || (d[s.name] = []), s.checked && d[s.name].push(s.value));
      else if (s.type === "radio")
        s.checked && (d[s.name] = s.value);
      else if (s.type === "select-multiple") {
        d[s.name] = [];
        for (let r = 0; r < s.options.length; r++)
          s.options[r].selected && d[s.name].push(s.options[r].value);
      } else if (n && s.type === "hidden")
        d[s.name] = s.value;
      else if (n && (s.type === "number" || s.type === "range")) {
        const r = Number(s.value);
        d[s.name] = s.value === "" || isNaN(r) ? null : r;
      } else
        d[s.name] = s.value;
  }
  return d;
}
function be(t) {
  if (typeof t != "string") return !!t;
  const e = t.trim().toLowerCase();
  return e !== "false" && e !== "0" && e !== "" && e !== "off" && e !== "no";
}
function mn(t, e) {
  const n = t.elements, a = [], d = {};
  for (let c = 0; c < n.length; c++) {
    const i = n[c];
    i.name && i.type === "checkbox" && (d[i.name] = (d[i.name] || 0) + 1);
  }
  for (let c = 0; c < n.length; c++) {
    const i = n[c];
    if (i.type === "file" || i.type === "submit" || i.type === "button") continue;
    const o = i.getAttribute("data-ashlar-fill-as") || i.name;
    if (!o || !(o in e)) continue;
    const s = e[o];
    if (i.type === "checkbox") {
      if (Array.isArray(s))
        i.checked = s.indexOf(i.value) !== -1;
      else if (d[i.name] > 1) {
        const r = String(s).split(",").map(function(u) {
          return u.trim();
        });
        i.checked = r.indexOf(i.value) !== -1;
      } else
        i.checked = be(s);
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
function gn(t, e, { get: n, set: a }) {
  Object.defineProperty(t, "value", {
    get: function() {
      return n ? n.call(this) : e.get.call(this);
    },
    set: function(d) {
      a ? a.call(this, d, (c) => e.set.call(this, c)) : e.set.call(this, d);
    },
    configurable: !0
  });
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.coerceBool = be, window.Ashlar.populateForm = mn, window.Ashlar.serializeForm = pn, window.Ashlar.resolveFormMethod = hr);
function St(...t) {
  return t.filter((e) => e != null && e !== "").map((e, n) => n === 0 ? e.replace(/\/+$/, "") : e.replace(/^\/+/, "").replace(/\/+$/, "")).filter(Boolean).join("/");
}
function Xt(t, e) {
  return Object.assign({
    "Content-Type": "application/json",
    Accept: "application/json"
  }, t, e ? { Authorization: e } : null);
}
function fr(t, e = "ashlar-core") {
  try {
    return t ? JSON.parse(t) : {};
  } catch (n) {
    return console.error(`[${e}] Invalid headers JSON:`, n), {};
  }
}
const pr = {};
function Ra(t, e) {
  pr[t] = e;
}
function Da(t) {
  return pr[t] || { ingress: (e) => e, egress: (e) => e };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerDataMapper = Ra, window.Ashlar.getDataMapper = Da);
function Z(t) {
  const e = t ? t.closest("[lang]") : null, n = (e ? e.getAttribute("lang") || e.lang : null) || (typeof document < "u" && document.documentElement ? document.documentElement.getAttribute("lang") || document.documentElement.lang : null) || (typeof navigator < "u" ? navigator.language : null);
  return n ? n.trim() : "en-US";
}
function Gt() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._localeObserverBound && (window.Ashlar._localeObserverBound = !0, mt(function() {
    new MutationObserver(function() {
      I(document, "ashlar-core:locale-change", {});
    }).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["lang"],
      subtree: !0
    });
  }, "ashlar-core")));
}
const mr = {};
function gr(t, e) {
  if (!t || typeof e != "object") return;
  const n = t.toLowerCase().split("-")[0];
  mr[n] = e;
}
function xt(t) {
  if (!t) return null;
  const e = t.toLowerCase().split("-")[0];
  return mr[e] || null;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.registerLocaleFallback = gr, window.Ashlar.getLocaleFallback = xt, window.Ashlar.ensureLocaleObserver = Gt);
function Oa(t) {
  const e = t.length, n = new Int32Array(e), a = [];
  for (let i = 0; i < e; i++) {
    const o = t[i];
    let s = 0, r = a.length;
    for (; s < r; ) {
      const u = s + r >> 1;
      t[a[u]] < o ? s = u + 1 : r = u;
    }
    n[i] = s > 0 ? a[s - 1] : -1, a[s] = i;
  }
  const d = new Array(a.length);
  let c = a.length ? a[a.length - 1] : -1;
  for (let i = a.length - 1; i >= 0; i--)
    d[i] = t[c], c = n[c];
  return d;
}
function Ma(t, e, n) {
  t.isConnected && typeof t.moveBefore == "function" ? t.moveBefore(e, n) : t.insertBefore(e, n);
}
function _t(t, e) {
  let n = t.firstChild, a = 0;
  for (; n && a < e.length && n === e[a]; )
    n = n.nextSibling, a++;
  if (!n && a === e.length) return;
  const d = /* @__PURE__ */ new Map();
  for (let h = 0; h < e.length; h++) d.set(e[h], h);
  const c = [];
  let i = !0, o = !1;
  for (let h = t.firstChild; h; h = h.nextSibling) {
    const f = d.get(h);
    if (f === void 0) {
      o = !0;
      continue;
    }
    c.length && f < c[c.length - 1] && (i = !1), c.push(f);
  }
  if (o)
    if (!c.length)
      t.textContent = "";
    else
      for (let h = t.firstChild; h; ) {
        const f = h.nextSibling;
        d.has(h) || t.removeChild(h), h = f;
      }
  const s = new Uint8Array(e.length), r = i ? c : Oa(c);
  for (let h = 0; h < r.length; h++) s[r[h]] = 1;
  let u = null, m = null, p = null;
  for (let h = e.length - 1; h >= 0; h--) {
    const f = e[h];
    if (f.parentNode !== t) {
      m || (m = document.createDocumentFragment()), m.insertBefore(f, m.firstChild), p = f;
      continue;
    }
    m && (t.insertBefore(m, u), m = null, u = p), !s[h] && f.nextSibling !== u && Ma(t, f, u), u = f;
  }
  m && t.insertBefore(m, u);
}
const In = {}, ue = /* @__PURE__ */ new Map();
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
const _n = "[data-ashlar-fillable], [data-ashlar-render-key]";
function Yt(t, e) {
  const n = e.parentElement, a = n ? n.closest(_n) : null;
  return a !== null && a !== t && t.contains(a);
}
function _r(t, e) {
  const n = e === null ? "" : String(e);
  t.textContent !== n && (t.textContent = n);
}
function it(t, e) {
  if (!t || !e) return t;
  const n = t.querySelector(_n) !== null, a = t.querySelectorAll("[data-ashlar-field]");
  for (let o = 0; o < a.length; o++) {
    const s = a[o], r = e[s.getAttribute("data-ashlar-field")];
    r === void 0 || n && Yt(t, s) || _r(s, r);
  }
  const d = t.querySelectorAll("[data-ashlar-attr]");
  for (let o = 0; o < d.length; o++) {
    const s = d[o];
    if (n && Yt(t, s)) continue;
    const r = s.getAttribute("data-ashlar-attr").split(",");
    for (let u = 0; u < r.length; u++) {
      const m = r[u].trim().split(":");
      if (m.length !== 2) continue;
      const p = m[0].trim();
      if (qe(p)) {
        j('[ashlar-core] Refusing to bind unsafe attribute "' + p + '" in data-ashlar-attr', s);
        continue;
      }
      const h = e[m[1].trim()];
      if (h !== void 0)
        if (h === null)
          s.hasAttribute(p) && s.removeAttribute(p), p === "value" && "value" in s && s.value !== "" && (s.value = "");
        else {
          const f = String(h);
          if (Ie(p) && !Nt(f, p)) {
            j('[ashlar-core] Refusing unsafe URL for "' + p + '" in fill()', s), s.hasAttribute(p) && s.removeAttribute(p);
            continue;
          }
          s.getAttribute(p) !== f && (s.setAttribute(p, f), p === "value" && "value" in s && (s.value = f));
        }
    }
  }
  const c = t.querySelectorAll("[data-ashlar-show]");
  for (let o = 0; o < c.length; o++) {
    const s = c[o], r = s.getAttribute("data-ashlar-show");
    r in e && !(n && Yt(t, s)) && s.classList.toggle("hidden", !e[r]);
  }
  const i = t.querySelectorAll("[data-ashlar-class]");
  for (let o = 0; o < i.length; o++) {
    const s = i[o];
    if (n && Yt(t, s)) continue;
    const r = s.getAttribute("data-ashlar-class").split(",");
    for (let u = 0; u < r.length; u++) {
      const m = r[u].trim().split(":");
      if (m.length !== 2) continue;
      const p = m[0].trim(), h = m[1].trim();
      h in e && s.classList.toggle(p, !!e[h]);
    }
  }
  return t;
}
function Na(t, e) {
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
      const e = t.target, n = e.querySelector(_n) !== null, a = e.querySelectorAll("[data-ashlar-field]");
      for (let d = 0; d < a.length; d++)
        n && Yt(e, a[d]) || _r(a[d], null);
    }
})));
function bn(t, e) {
  if (!t || !e) return t;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const c = n.currentNode;
    c.textContent.indexOf("{{") !== -1 && (c.textContent = c.textContent.replace(
      /\{\{\s*(\w+)\s*\}\}/g,
      function(i, o) {
        return e[o] != null ? e[o] : "";
      }
    ));
  }
  const a = function(c, i) {
    return e[i] != null ? e[i] : "";
  }, d = Array.from(t.querySelectorAll("*"));
  t.nodeType === 1 && d.push(t);
  for (let c = 0; c < d.length; c++) {
    const i = d[c], o = Array.from(i.attributes);
    for (let s = 0; s < o.length; s++) {
      const r = o[s];
      if (r.value.indexOf("{{") !== -1) {
        if (qe(r.name)) {
          j('[ashlar-core] Refusing to interpolate unsafe attribute "' + r.name + '" in fillTemplate()', i);
          continue;
        }
        const u = r.value.replace(/\{\{\s*(\w+)\s*\}\}/g, a);
        if (Ie(r.name) && !Nt(u, r.name)) {
          j('[ashlar-core] Refusing unsafe URL for "' + r.name + '" in fillTemplate()', i), i.removeAttribute(r.name);
          continue;
        }
        i.setAttribute(r.name, u);
      }
    }
  }
  return t;
}
const Fa = /\{\{\s*(\w+)\s*\}\}/g;
function Rn(t, e) {
  return t.replace(Fa, function(n, a) {
    const d = e[a];
    return d ?? "";
  });
}
function br(t) {
  const e = [], n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const c = n.currentNode;
    if (c.nodeValue.indexOf("{{") === -1) continue;
    const i = c.parentNode;
    e.push({ node: c, el: i.childNodes.length === 1 ? i : null, raw: c.nodeValue, last: c.nodeValue });
  }
  const a = [], d = Array.from(t.querySelectorAll("*"));
  d.push(t);
  for (let c = 0; c < d.length; c++) {
    const i = d[c].attributes;
    for (let o = 0; o < i.length; o++)
      if (i[o].value.indexOf("{{") !== -1) {
        if (qe(i[o].name)) {
          j('[ashlar-core] Refusing to compile unsafe attribute "' + i[o].name + '" in compileTokens()', d[c]);
          continue;
        }
        a.push({ el: d[c], name: i[o].name, raw: i[o].value, last: i[o].value });
      }
  }
  return { texts: e, attrs: a };
}
function Qe(t, e) {
  const n = t.texts;
  for (let d = 0; d < n.length; d++) {
    const c = n[d], i = Rn(c.raw, e);
    i !== c.last && (c.last = i, c.el ? c.el.textContent = i : c.node.nodeValue = i);
  }
  const a = t.attrs;
  for (let d = 0; d < a.length; d++) {
    const c = a[d], i = Rn(c.raw, e);
    if (Ie(c.name) && !Nt(i, c.name)) {
      c.last !== In && j('[ashlar-core] Refusing unsafe URL for "' + c.name + '" in applyTokens()', c.el), c.last = In, c.el.hasAttribute(c.name) && c.el.removeAttribute(c.name);
      continue;
    }
    i !== c.last && (c.last = i, c.el.setAttribute(c.name, i), c.name === "value" && "value" in c.el && (c.el.value = i));
  }
}
function ve(t, e, n, a, d) {
  const c = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.length; s++) {
    const r = n[s];
    r !== null && (c.has(r) ? i.add(r) : c.add(r));
  }
  if (!i.size || !yt(a)) return;
  const o = d ? d + ' "' + e + '"' : '"' + e + '"';
  j(
    "[" + (t || "ashlar-core") + "] " + o + ": duplicate keys " + Array.from(i).map(function(s) {
      return JSON.stringify(s);
    }).join(", "),
    a
  );
}
const Dn = "data-ashlar-render-key", On = /\s([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function Mn(t, e) {
  const n = t.indexOf("<");
  if (n === -1) return null;
  const a = t.indexOf(">", n);
  if (a === -1) return null;
  const d = t.slice(n, a), c = e.toLowerCase();
  On.lastIndex = 0;
  let i;
  for (; (i = On.exec(d)) !== null; )
    if (i[1].toLowerCase() === c) {
      const o = i[2] !== void 0 ? i[2] : i[3] !== void 0 ? i[3] : i[4] !== void 0 ? i[4] : "";
      return o !== "" ? o : null;
    }
  return null;
}
function we(t, e) {
  return t ? t.id != null ? String(t.id) : typeof t.html == "string" ? e && Mn(t.html, e) || Mn(t.html, "id") : null : null;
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
function Pa(t, e, n, a, d, c) {
  const i = Wt();
  for (let r = t.firstChild; r; r = r.nextSibling) {
    const u = r.nodeType === 1 ? r.getAttribute(Dn) : null;
    u !== null && i.add(u, r);
  }
  const o = [], s = [];
  for (let r = 0; r < e.length; r++) {
    const u = e[r], m = String(a(u));
    o.push(m);
    let p = i.take(m);
    if (!p) {
      const h = ye(n, c);
      if (!h || (bn(h, u), p = h.firstElementChild, !p)) continue;
      p.setAttribute(Dn, m);
    }
    d(p, u, r), s.push(p);
  }
  _t(t, s), ve(c || "ashlar-core", n, o, t, "renderList");
}
function yn(t, e) {
  const n = {}, a = t.querySelectorAll("[" + e + "]");
  for (let d = 0; d < a.length; d++)
    n[a[d].getAttribute(e)] = a[d].textContent, a[d].remove();
  return n;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.fillTemplate = bn, window.Ashlar.fill = it, window.Ashlar.ashlarFill = Na, window.Ashlar.renderList = Pa);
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
  const d = a.trim().toLowerCase();
  return !(d === "false" || d === "0");
}
function vn(t, e) {
  return (t.getAttribute(e) || "").split(",").map((n) => n.trim()).filter(Boolean);
}
const Pe = /* @__PURE__ */ new Map();
function yr(t, e) {
  const n = (t ? t.join("|") : "") + "::" + e;
  if (Pe.has(n)) return Pe.get(n);
  const a = new Set(t || []), d = function(c, i) {
    const o = c.getAttribute(i);
    return o !== null && a.has(o) ? o : e;
  };
  return Pe.set(n, d), d;
}
function vr(t, e, n) {
  const a = parseFloat(t.getAttribute(e));
  return isNaN(a) ? n : a;
}
function wn(t, e, n) {
  const a = t.getAttribute(e);
  if (!a) return n;
  try {
    return JSON.parse(a);
  } catch {
    return n;
  }
}
function wr(t, e, n, a, d) {
  if (!t || e === null) return !0;
  const c = a || "ashlar-component", i = t.type;
  if (i === "trigger" || i === "marker" || i === "string" || i === "list" || !i || e === "" && t.fallback !== void 0)
    return !0;
  const o = (s) => {
    d ? j(s, d) : j(s);
  };
  if (i === "boolean") {
    const s = e.trim().toLowerCase();
    return s !== "" && s !== "true" && s !== "false" && s !== "1" && s !== "0" ? (o(`[${c}] Invalid value "${e}" for boolean attribute "${n}". Allowed: "true", "false", or presence-only.`), !1) : !0;
  }
  if (i === "enum") {
    const s = t.values || [];
    return s.includes(e) ? !0 : (o(`[${c}] Invalid value "${e}" for attribute "${n}". Allowed: ${s.join(", ")}. Fallback: "${t.fallback}".`), !1);
  }
  if (i === "integer") {
    if (!/^-?\d+$/.test(e))
      return o(`[${c}] Invalid integer "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1;
    const s = parseInt(e, 10);
    return t.min !== void 0 && s < t.min ? (o(`[${c}] Value ${s} for attribute "${n}" is less than min (${t.min}).`), !1) : t.max !== void 0 && s > t.max ? (o(`[${c}] Value ${s} for attribute "${n}" is greater than max (${t.max}).`), !1) : !0;
  }
  if (i === "float")
    return isNaN(Number(e)) ? (o(`[${c}] Invalid float "${e}" for attribute "${n}". Fallback: ${t.fallback}.`), !1) : !0;
  if (i === "json")
    try {
      return JSON.parse(e), !0;
    } catch (s) {
      return o(`[${c}] Invalid JSON for attribute "${n}": ${s.message}. Fallback: ${t.fallback}.`), !1;
    }
  return !0;
}
function X(t, e, n) {
  for (const a in n) {
    const [d, c, i] = n[a];
    Object.defineProperty(t, a, {
      // Getter only, no setter — assignment throws in strict mode (ES
      // modules are strict). Deliberate: it forbids a drifting copy.
      get: function() {
        return d(e, c, i);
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
    let d = a.read;
    if (!d && a.type)
      switch (a.type) {
        case "enum":
          d = yr(a.values, a.fallback);
          break;
        case "integer":
          d = Vt;
          break;
        case "float":
          d = vr;
          break;
        case "boolean":
          d = kt;
          break;
        case "list":
          d = vn;
          break;
        case "json":
          d = wn;
          break;
        case "string":
        default:
          d = Q;
          break;
      }
    d || (d = Q), e[a.prop] = [d, n, a.fallback];
  }
  return e;
}
function Ba(t) {
  const e = {};
  for (const n in t) {
    const a = t[n];
    a && a.effect && (e[n] = a.effect);
  }
  return Object.keys(e).length ? e : null;
}
function Ua(t) {
  if (t.onAttrChange && !t.declared) return null;
  const e = /* @__PURE__ */ new Set();
  if (t.effects) for (const n in t.effects) e.add(n);
  if (t.onAttrChange && t.declared) for (const n of t.declared) e.add(n);
  return e;
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.defineAttrs = X, window.Ashlar.attrSpec = J, window.Ashlar.attrStr = Q, window.Ashlar.attrInt = Vt, window.Ashlar.attrBool = kt, window.Ashlar.attrList = vn, window.Ashlar.attrEnum = yr, window.Ashlar.attrFloat = vr, window.Ashlar.attrJson = wn);
const Be = 100, Xe = /* @__PURE__ */ new Map();
let Je = !1;
function Ha() {
  Xe.clear(), Je = !1;
}
function Ar() {
  return cr() ? {} : null;
}
function Er(t, e, n, a) {
  let d = Xe.get(e);
  d || Xe.set(e, d = /* @__PURE__ */ new Map());
  let c = d.get(n);
  c || d.set(n, c = { count: 0, round: null }), c.round !== t && (c.round = t, Je || (Je = !0, setTimeout(Ha, 0)), ++c.count === Be && j(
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
function Sr(t, e, n, a) {
  if (t.nodeType !== 1) return;
  const c = e.indexOf("[") !== -1 || e.indexOf(".") !== -1 || e.indexOf("#") !== -1 ? e : "[" + e + "]", i = { selector: e, attribute: n, ComponentFn: a };
  if (t.matches && t.matches(c) && Ae(t, i), t.querySelectorAll) {
    const o = t.querySelectorAll(c);
    for (let s = 0; s < o.length; s++)
      Ae(o[s], i);
  }
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._bootHolds = window.Ashlar._bootHolds || 0, window.Ashlar._bootQueue = window.Ashlar._bootQueue || []);
function za() {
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
function Tr() {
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
function kr(t) {
  const e = Re(), n = t.observed || [];
  for (let a = 0; a < n.length; a++) {
    const d = n[a];
    e.byAttr.has(d) || e.byAttr.set(d, []), e.byAttr.get(d).push(t);
  }
  if (e.byDeclaredAttr = e.byDeclaredAttr || /* @__PURE__ */ new Map(), t.attributes)
    for (const a in t.attributes) {
      e.byDeclaredAttr.has(a) || e.byDeclaredAttr.set(a, []);
      const d = e.byDeclaredAttr.get(a);
      d.some((c) => c.componentTag === t.componentTag) || d.push({
        spec: t.attributes[a],
        componentTag: t.componentTag
      });
    }
  if (t.onAttrChange || t.effects) {
    e.reactive.push(t);
    const a = Ua(t);
    if (a === null)
      e.reactiveWildcard.push(t);
    else
      for (const d of a)
        e.byReactive.has(d) || e.byReactive.set(d, []), e.byReactive.get(d).push(t);
  }
  t.persist && e.persist.push(t), An();
}
function Cr() {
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
function Lr(t) {
  const e = Ar();
  for (let n = 0; n < t.length; n++)
    try {
      ja(t[n], e);
    } catch (a) {
      console.error("[ashlar-core] mutation handler failed", t[n].target, a);
    }
}
function Ka() {
  if (typeof window > "u" || !window.Ashlar) return;
  window.Ashlar._attrFilterRefreshQueued = !1;
  const t = window.Ashlar._attrObserver;
  if (!t || typeof document > "u" || !document.body) return;
  const e = t.takeRecords ? t.takeRecords() : [];
  t.disconnect();
  const n = Cr(), a = { attributes: !0, subtree: !0, attributeOldValue: !0 };
  n && (a.attributeFilter = n), t.observe(document.body, a), e.length && Lr(e);
}
function An() {
  typeof window > "u" || !window.Ashlar || !window.Ashlar._attrObserver || window.Ashlar._attrFilterRefreshQueued || (window.Ashlar._attrFilterRefreshQueued = !0, queueMicrotask(Ka));
}
function Nn(t, e, n, a, d) {
  for (let c = 0; c < t.length; c++) {
    const i = t[c];
    if (!e[i.attribute]) continue;
    const s = i.effects && i.effects[n] || (i.onAttrChange && (!i.declared || i.declared.has(n)) ? i.onAttrChange : null);
    s && (d && Er(d, e, n, i.componentTag), s(e, n, a));
  }
}
function ja(t, e) {
  const n = t.attributeName, a = n.indexOf("data-ashlar-") === 0, d = Re(), c = d.byAttr.get(n), i = n.indexOf("data-") === 0 ? d.byReactive.get(n) : void 0, o = !!(d.byDeclaredAttr && d.byDeclaredAttr.has(n));
  if (!a && !c && !i && !(o && yt(t.target)))
    return;
  const s = t.target;
  if (t.oldValue === s.getAttribute(n)) return;
  if (o && yt(s)) {
    const u = d.byDeclaredAttr.get(n), m = s.getAttribute(n);
    for (let p = 0; p < u.length; p++)
      wr(u[p].spec, m, n, u[p].componentTag, s);
  }
  if (window.Ashlar._debugSink && (a || c || i) && window.Ashlar._debugSink("attr", n, s, { oldValue: t.oldValue, newValue: s.getAttribute(n) }), i && Nn(i, s, n, t.oldValue, e), a && d.reactiveWildcard.length && Nn(d.reactiveWildcard, s, n, t.oldValue, e), !c) return;
  const r = c.length > 1 ? c.slice() : c;
  for (let u = 0; u < r.length; u++) {
    const m = r[u];
    if (!m._ashlarDisposed) {
      if (m.handler) {
        m.handler(s, n, t.oldValue);
        continue;
      }
      m.onAttributeChange && s[m.attribute] ? m.onAttributeChange(s, n) : (Sr(s, m.selector, m.attribute, m.ComponentFn), m.onInit && m.onInit(s));
    }
  }
}
function xr() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._attrObserverBound && (window.Ashlar._attrObserverBound = !0, window.Ashlar._refreshAttrFilter = An, mt(function() {
    const t = new MutationObserver(Lr);
    window.Ashlar._attrObserver = t;
    const e = Cr(), n = {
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
function Fn(t, e) {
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
  const a = e.slice(), d = Se(), c = d.length ? d.slice() : d;
  if (t.target && c.length)
    for (let i = 0; i < c.length; i++) {
      const o = c[i];
      if (o._ashlarDisposed) continue;
      const s = o.query, r = t.target.nodeType === 1 ? t.target.matches && t.target.matches(s) ? t.target : t.target.closest ? t.target.closest(s) : null : t.target.parentElement && t.target.parentElement.closest ? t.target.parentElement.closest(s) : null;
      r && o.onSubtreeChange(r, t);
    }
  for (let i = 0; i < t.addedNodes.length; i++) {
    const o = t.addedNodes[i];
    if (o.nodeType !== 1) continue;
    const s = !!(o.firstElementChild || o.children && o.children.length);
    for (let r = 0; r < a.length; r++) {
      const u = a[r];
      if (u._ashlarDisposed) continue;
      const m = u.query;
      if (m && (o.matches && o.matches(m) && (u.ComponentFn && Ae(o, u), u.onInit && u.onInit(o)), s && o.querySelectorAll)) {
        const p = o.querySelectorAll(m);
        for (let h = 0; h < p.length; h++)
          u.ComponentFn && Ae(p[h], u), u.onInit && u.onInit(p[h]);
      }
    }
  }
  for (let i = 0; i < t.removedNodes.length; i++) {
    const o = t.removedNodes[i];
    if (o.nodeType !== 1 || document.contains(o)) continue;
    const s = !!(o.firstElementChild || o.children && o.children.length);
    for (let r = 0; r < a.length; r++) {
      const u = a[r];
      if (u._ashlarDisposed) continue;
      const m = u.query;
      if (m && (o.matches && o.matches(m) && Fn(o, u), s && o.querySelectorAll)) {
        const p = o.querySelectorAll(m);
        for (let h = 0; h < p.length; h++) Fn(p[h], u);
      }
    }
  }
}
function Ir() {
  window.Ashlar = window.Ashlar || {}, !window.Ashlar._lifecycleObserverBound && (window.Ashlar._lifecycleObserverBound = !0, mt(function() {
    const t = new MutationObserver(function(e) {
      for (let n = 0; n < e.length; n++) {
        const a = e[n];
        if (a.type === "childList")
          try {
            qr(a);
          } catch (d) {
            console.error("[ashlar-core] lifecycle handler failed", a.target, d);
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
    const d = n[a];
    if (d.type === "childList")
      try {
        qr(d);
      } catch (c) {
        console.error("[ashlar-core] lifecycle handler failed", d.target, c);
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
  kr(a), xr();
  let d = !1;
  return function() {
    if (d) return;
    d = !0, a._ashlarDisposed = !0;
    const i = Re();
    for (let o = 0; o < n.length; o++) {
      const s = n[o], r = i.byAttr.get(s);
      if (r) {
        const u = r.indexOf(a);
        u !== -1 && r.splice(u, 1), r.length || i.byAttr.delete(s);
      }
    }
    An();
  };
}
function De(t) {
  if (!t || !t.query) throw new Error('[ashlar-core] observeLifecycle requires a "query" selector');
  const e = Ee();
  e.indexOf(t) === -1 && (delete t._ashlarDisposed, e.push(t), t.onSubtreeChange && Se().push(t)), Ir();
  let n = !1;
  return function() {
    if (n) return;
    n = !0, t._ashlarDisposed = !0;
    const d = Ee(), c = d.indexOf(t);
    c !== -1 && d.splice(c, 1);
    const i = Se(), o = i.indexOf(t);
    o !== -1 && i.splice(o, 1);
  };
}
function z(t, e, n, a, d = {}) {
  const c = d.extraAttributes || [], i = d.onAttributeChange || null, o = d.onSubtreeChange || null, s = d.onInit || null, r = d.onAttrChange || null, u = d.effects || null, m = d.attributes || null, p = m ? Ba(m) : u, h = m ? new Set(Object.keys(m)) : null, f = d.persist || null;
  function v(q) {
    const y = q || document.body;
    if (Sr(y, t, e, n), m && xe())
      for (const b in m) {
        const E = m[b], w = Array.from(y.querySelectorAll("[" + b + "]"));
        y.matches && y.matches("[" + b + "]") && w.push(y);
        for (let _ = 0; _ < w.length; _++) {
          const T = w[_];
          yt(T) && wr(E, T.getAttribute(b), b, a, T);
        }
      }
    s && s(y);
  }
  const l = [];
  if (t.indexOf("[") !== -1) {
    const q = /\[([\w-]+)/g;
    let y;
    for (; (y = q.exec(t)) !== null; )
      l.push(y[1]);
  } else
    l.push(t);
  kr({
    selector: t,
    attribute: e,
    componentTag: a,
    attributes: m,
    ComponentFn: n,
    onInit: s,
    observed: l.concat(c),
    onAttributeChange: i,
    onAttrChange: r,
    effects: p,
    declared: h,
    persist: f
  }), xr();
  const g = t.indexOf("[") !== -1 || t.indexOf(".") !== -1 || t.indexOf("#") !== -1, A = d.subtreeQuery || (g ? t : "[" + t + "]"), S = {
    selector: t,
    attribute: e,
    ComponentFn: n,
    onInit: s,
    onSubtreeChange: o,
    query: A
  };
  Ee().push(S), o && A && Se().push(S), Ir(), typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = v, window.Ashlar.registerComponent = z, window.Ashlar.observeLifecycle = De, window.Ashlar.observeAttributes = $t, window.Ashlar.withoutLifecycle = Rr);
  function C() {
    Tr() > 0 ? dt(function() {
      v(document.body);
    }) : v(document.body);
  }
  return document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", C) : C(), v;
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
    const i = parseFloat(t), o = parseFloat(e);
    return (isNaN(i) ? 0 : i) - (isNaN(o) ? 0 : o);
  }
  const d = t != null ? String(t) : "", c = e != null ? String(e) : "";
  return a ? a.compare(d, c) : d < c ? -1 : d > c ? 1 : 0;
}
function Ot(t, e) {
  let n = !1;
  return function() {
    n || (n = !0, queueMicrotask(function() {
      n = !1;
      const d = Ar();
      d && Er(d, t, ""), t(), e && e();
    }));
  };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.createBatcher = Ot);
function Dr(t) {
  t = t || {};
  let e = t.windowSize > 0 ? t.windowSize : 1e3, n = t.pageSize > 0 ? t.pageSize : 200, a = t.threshold != null ? t.threshold : 25, d = t.fetchDebounce != null ? t.fetchDebounce : 120;
  const c = typeof t.requestPage == "function" ? t.requestPage : function() {
  }, i = typeof t.onChange == "function" ? t.onChange : function() {
  }, o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  let u = 0, m = 0, p = t.queryGen ?? 0, h = { sort: null, filters: {}, search: "" }, f = null, v = 0, l = 0, g = 0, A = !1;
  function S(E) {
    s.set(E, ++v);
  }
  function C() {
    const E = Math.min(l, u), w = Math.min(g, u);
    if (w <= E) return [E, E];
    const _ = Math.min(a, Math.floor(Math.max(0, e - (w - E)) / 2)), T = Math.max(0, E - _), L = Math.min(u, w + _);
    return [T, L];
  }
  function q() {
    return !!(h && (h.search || h.filters && Object.keys(h.filters).length));
  }
  function y() {
    const [E, w] = g > l ? C() : [0, Math.min(e, u)], _ = Math.max(e, w - E);
    if (o.size <= _) return;
    const T = Array.from(o.keys()).sort(function(k, x) {
      const D = k >= E && k < w, O = x >= E && x < w;
      return D !== O ? D ? 1 : -1 : (s.get(k) || 0) - (s.get(x) || 0);
    });
    let L = 0;
    for (; o.size > _ && L < T.length; )
      o.delete(T[L]), s.delete(T[L]), L++;
  }
  function b(E, w) {
    r.add(E), c(h, E, w);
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
      return u;
    },
    get grandTotal() {
      return m;
    },
    get queryGen() {
      return p;
    },
    get size() {
      return o.size;
    },
    // Render client hands its visible logical range; stamps in-range resident
    // rows as freshly used, then checks if any page in range (padded by threshold)
    // is missing from cache and needs to be fetched (page-aligned).
    ensure: function(E, w) {
      clearTimeout(f), l = E, g = w;
      for (let D = E; D < w; D++)
        o.has(D) && S(D);
      if (y(), u <= 0) return;
      const [_, T] = C();
      if (T <= _) return;
      const L = Math.floor(_ / n), k = Math.floor(Math.max(0, T - 1) / n);
      let x = -1;
      for (let D = L; D <= k; D++) {
        const O = D * n, F = Math.min(n, u - O);
        let P = !1;
        const H = Math.max(O, _), U = Math.min(O + F, T);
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
      x !== -1 && (f = setTimeout(function() {
        b(x, n);
      }, d));
    },
    // Splice a fetched page. Stale (superseded-query) responses are dropped.
    // Out-of-order pages splice at their own offset, so order is irrelevant.
    // Returns whether the page counted as an answer — the render client keys
    // its loading affordance off that.
    ingest: function(E) {
      if (E = E || {}, E.queryGen != null && E.queryGen !== p) return !1;
      const w = E.offset || 0, _ = E.data || [];
      let T = 0;
      for (let L = 0; L < _.length; L++)
        _[L] != null && T++;
      if (T === 0 && E.filtered > 0)
        return r.delete(w), !1;
      A && (o.clear(), s.clear(), A = !1), m = E.total != null ? E.total : m, u = E.filtered != null ? E.filtered : E.data ? E.data.length : u;
      for (let L = 0; L < _.length; L++)
        _[L] != null && (o.set(w + L, _[L]), S(w + L));
      return r.delete(w), y(), i(), !0;
    },
    // First load: fetch page 0 at the current generation (no bump).
    requestInitial: function(E) {
      E && (h = E), b(0, n);
    },
    // Query change: new generation, stale rows stay visible until the first
    // response of the new generation lands in ingest() — no blanking, no
    // placeholder flash (ashlar-table--loading is the refresh affordance).
    invalidate: function(E) {
      p++, r.clear(), clearTimeout(f), E && (h = E), A = !0, b(0, n);
    },
    // Post-mutation refresh of a windowed view: same stale-while-revalidate
    // swap as invalidate(), but re-requests the page at the CURRENT scroll
    // position instead of jumping back to page 0.
    revalidate: function() {
      p++, r.clear(), clearTimeout(f), A = !0;
      const E = Math.max(0, Math.floor(l / n) * n);
      b(E, n);
    },
    // Failed page fetch: release the offset so the next ensure() (scroll,
    // filter, resize) can re-request it. No onChange(), no auto-retry.
    release: function(E) {
      r.delete(E);
    },
    destroy: function() {
      p++, clearTimeout(f), o.clear(), s.clear(), r.clear();
    },
    configure: function(E) {
      E = E || {};
      let w = !1;
      if (E.windowSize != null && E.windowSize > 0 && E.windowSize !== e) {
        const _ = E.windowSize < e;
        e = E.windowSize, _ && y(), w = !0;
      }
      E.pageSize != null && E.pageSize > 0 && (n = E.pageSize), E.threshold != null && E.threshold >= 0 && (a = E.threshold), E.fetchDebounce != null && E.fetchDebounce >= 0 && (d = E.fetchDebounce), this.ensure(l, g), w && i();
    },
    setGrandTotal: function(E) {
      E == null || isNaN(E) || E < 0 || (m = E, q() || (u = E), i());
    }
  };
}
const Te = 200, Or = 15;
function Ye(t, e, n, a, d = Or, c = 1) {
  if (a <= 0 || n <= 0)
    return { start: 0, end: 0, topPadding: 0, bottomPadding: 0 };
  const i = Math.ceil(a / c), o = Math.min(i, Math.floor(Math.max(0, t) / n)), s = Math.max(0, o - d), r = Math.min(i, s + Math.ceil(e / n) + 2 * d);
  return {
    start: s * c,
    end: Math.min(a, r * c),
    topPadding: s * n,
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
  const n = Mr(t).concat(document.scrollingElement), a = n.map(function(d) {
    return d.scrollTop;
  });
  e(), n.forEach(function(d, c) {
    d.scrollTo({ top: a[c], behavior: "instant" });
  });
}
function Nr({ host: t, body: e, from: n = e, onFrame: a, onResize: d }) {
  let c = [], i = [], o = t.offsetWidth, s = !1, r = null;
  const u = new ResizeObserver(m);
  function m() {
    r === null && (r = requestAnimationFrame(h));
  }
  function p() {
    s = !0, m();
  }
  function h() {
    r = null;
    const l = o;
    o = t.offsetWidth, o && ((s || o !== l) && (s = !1, v(), f(), d()), a());
  }
  function f() {
    c = Mr(n), c.concat(window).forEach(function(l) {
      l.addEventListener("scroll", m, { passive: !0 });
    }), c.concat(t).forEach(function(l) {
      u.observe(l);
    }), i = c.filter(function(l) {
      return l !== t && t.contains(l);
    }).concat(t).map(function(l) {
      return { el: l, value: l.style.overflowAnchor };
    }), i.forEach(function(l) {
      l.el.style.overflowAnchor = "none";
    });
  }
  function v() {
    c.concat(window).forEach(function(l) {
      l.removeEventListener("scroll", m);
    }), u.disconnect(), i.forEach(function(l) {
      l.el.style.overflowAnchor = l.value;
    });
  }
  return f(), window.addEventListener("resize", p, { passive: !0 }), {
    // `offset`: how far the first row is scrolled past the top of the visible area; negative while
    // it is below that top. `height`: the height of the visible area.
    metrics: function() {
      const l = c.map(function(S) {
        return { top: S.getBoundingClientRect().top + S.clientTop, height: S.clientHeight };
      });
      l.push({ top: 0, height: window.innerHeight });
      const g = l.reduce(function(S, C) {
        const q = Math.min(S.height, C.height), y = S.top + S.height - q;
        return { top: Math.max(S.top, Math.min(C.top, y)), height: q };
      }), A = e.getBoundingClientRect().top + e.clientTop - e.scrollTop;
      return { offset: g.top - A, height: g.height };
    },
    // Scrolls the innermost element that has something to scroll.
    scrollBy: function(l) {
      (c.find(function(A) {
        return A.scrollHeight > A.clientHeight;
      }) || window).scrollBy({ top: l, behavior: "instant" });
    },
    destroy: function() {
      v(), window.removeEventListener("resize", p), r !== null && cancelAnimationFrame(r);
    }
  };
}
function Fr(t) {
  return (t || "").replace(/^#/, "");
}
function qt(t) {
  const e = t === void 0 ? location.hash : t, n = {}, a = Fr(e);
  if (!a) return n;
  const d = a.split("&");
  for (let c = 0; c < d.length; c++) {
    const i = d[c];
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
function ft(t, e) {
  if (!t) return;
  const n = qt();
  e == null ? delete n[t] : n[t] = String(e);
  const d = Object.keys(n).map(function(c) {
    const i = n[c];
    return i === "" ? c : c + ":" + encodeURIComponent(i);
  }).join("&");
  Fr(location.hash) !== d && (location.hash = d);
}
function En(t) {
  return t.button === 1 || t.ctrlKey || t.metaKey || t.shiftKey ? !1 : (t.preventDefault(), !0);
}
function wt(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-hash")) return null;
  const n = t.getAttribute("data-ashlar-hash");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "-" + e : a : e || null;
}
function Pr(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function Ze(t) {
  return !t || typeof t != "string" ? null : t.endsWith(".asc") ? { fieldOrColumn: t.slice(0, -4), direction: "asc" } : t.endsWith(".desc") ? { fieldOrColumn: t.slice(0, -5), direction: "desc" } : null;
}
function Br(t, e) {
  return !t || !Array.isArray(e) || e.length === 0 ? null : t + ":" + e.map(encodeURIComponent).join(",");
}
function tn(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e), a = t.slice(e + 1), d = a ? a.split(",").map(function(c) {
    try {
      return decodeURIComponent(c);
    } catch {
      return c;
    }
  }).filter(Boolean) : [];
  return { key: n, values: d };
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.hashParse = qt, window.Ashlar.hashGet = lt, window.Ashlar.hashSet = ft, window.Ashlar.hashLinkClick = En, window.Ashlar.resolveHashNamespace = wt, window.Ashlar.hashSortEncode = Pr, window.Ashlar.hashSortDecode = Ze, window.Ashlar.hashFilterEncode = Br, window.Ashlar.hashFilterDecode = tn);
function Wa(t) {
  return (t || "").replace(/^\?/, "");
}
function en(t) {
  const e = t === void 0 ? typeof window < "u" ? window.location.search : "" : t, n = {}, a = Wa(e);
  if (!a) return n;
  const d = new URLSearchParams(a);
  for (const [c, i] of d.entries())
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
function It(t, e) {
  if (!t || !t.hasAttribute("data-ashlar-query")) return null;
  const n = t.getAttribute("data-ashlar-query");
  if (n && n.trim() !== "") return n.trim();
  const a = t.getAttribute("data-ashlar-sort") || t.getAttribute("data-ashlar-search-for") || t.getAttribute("data-ashlar-search") || t.getAttribute("data-ashlar-filter") || t.id;
  return a ? e ? a + "_" + e : a : e || null;
}
function Ur(t, e) {
  return !e || e === "none" || t === null || t === void 0 ? null : String(t) + "." + e;
}
function nn(t, e) {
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
function rn(t) {
  return !t || typeof t != "string" ? [] : t.split(",").map(function(e) {
    try {
      return decodeURIComponent(e.trim());
    } catch {
      return e.trim();
    }
  }).filter(Boolean);
}
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.queryParse = en, window.Ashlar.queryGet = Mt, window.Ashlar.querySet = Ne, window.Ashlar.resolveQueryParam = It, window.Ashlar.querySortEncode = Ur, window.Ashlar.querySortDecode = nn, window.Ashlar.queryFilterEncode = Hr, window.Ashlar.queryFilterDecode = rn);
function Ce(t, e, n, a) {
  const d = typeof a == "number" ? a : 4, c = window.innerWidth, i = window.innerHeight, o = e.width, s = e.height, r = (n || "bottom").split("-"), u = r[0], m = r[1] === "start" || r[1] === "end" ? r[1] : "center", p = {
    top: ["top", "bottom", "right", "left"],
    bottom: ["bottom", "top", "right", "left"],
    left: ["left", "right", "top", "bottom"],
    right: ["right", "left", "top", "bottom"]
  }, h = p[u] || p.bottom;
  function f(S) {
    return S === "top" || S === "bottom" ? m === "start" ? t.left : m === "end" ? t.right - o : t.left + (t.width - o) / 2 : m === "start" ? t.top : m === "end" ? t.bottom - s : t.top + (t.height - s) / 2;
  }
  function v(S) {
    let C, q, y = !0;
    return S === "top" ? (C = t.top - d - s, q = f(S), C < 0 && (y = !1)) : S === "bottom" ? (C = t.bottom + d, q = f(S), C + s > i && (y = !1)) : S === "left" ? (C = f(S), q = t.left - d - o, q < 0 && (y = !1)) : (C = f(S), q = t.right + d, q + o > c && (y = !1)), { top: C, left: q, side: S, fits: y };
  }
  let l = null;
  for (let S = 0; S < h.length; S++) {
    const C = v(h[S]);
    if (C.fits) {
      l = C;
      break;
    }
  }
  l || (l = v(h[0]));
  let g = l.top, A = l.left;
  return o >= c ? A = 0 : (A < 0 && (A = 0), A + o > c && (A = c - o)), s >= i ? g = 0 : (g < 0 && (g = 0), g + s > i && (g = i - s)), { top: g, left: A, placement: l.side };
}
function an(t) {
  if (!t) return { width: 0, height: 0 };
  const e = t.style, n = e.visibility, a = e.display, d = e.position;
  e.visibility = "hidden", e.display = "block", e.position = "fixed";
  const c = t.offsetWidth, i = t.offsetHeight;
  return e.visibility = n, e.display = a, e.position = d, { width: c, height: i };
}
let ne = null;
const Va = "ashlar:storage-salt:v1", Pn = 32768;
function Bn(t) {
  let e = "";
  const n = t.byteLength;
  for (let a = 0; a < n; a += Pn)
    e += String.fromCharCode.apply(
      null,
      t.subarray(a, Math.min(a + Pn, n))
    );
  return btoa(e);
}
function Un(t) {
  const e = atob(t), n = e.length, a = new Uint8Array(n);
  for (let d = 0; d < n; d++)
    a[d] = e.charCodeAt(d);
  return a;
}
function zr(t, e) {
  let n = ne, a = {};
  return typeof CryptoKey < "u" && t instanceof CryptoKey ? n = t : t && typeof t == "object" && (a = t, typeof CryptoKey < "u" && a.key instanceof CryptoKey && (n = a.key)), { key: n, options: a };
}
async function Ga(t, e = {}) {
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
  const d = e.salt || Va, c = typeof d == "string" ? a.encode(d) : d, i = e.iterations || 1e5, o = await crypto.subtle.importKey(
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
    o,
    { name: "AES-GCM", length: 256 },
    !1,
    ["encrypt", "decrypt"]
  );
}
async function Hn(t, e = {}) {
  if (!t) {
    ne = null;
    return;
  }
  try {
    const n = e.method || "sha256";
    ne = await Ga(t, { ...e, method: n });
  } catch (n) {
    throw console.error("[ashlar-core/crypto] Key derivation failed:", n), ne = null, n;
  }
}
function he() {
  return ne;
}
async function $a(t, e, n) {
  const { key: a } = zr(e);
  if (t == null)
    return t;
  if (!a)
    throw new Error("[ashlar-crypto] Encryption failed: No active cryptographic key provided");
  try {
    const d = new TextEncoder(), c = crypto.getRandomValues(new Uint8Array(12)), i = typeof t == "string" ? t : JSON.stringify(t), o = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: c },
      a,
      d.encode(i)
    );
    return {
      v: 1,
      alg: "AES-GCM",
      encrypted: !0,
      iv: Bn(c),
      data: Bn(new Uint8Array(o))
    };
  } catch (d) {
    throw console.error("[ashlar-core/crypto] Encryption failed:", d), new Error("[ashlar-crypto] Encryption failed: " + (d && d.message ? d.message : String(d)));
  }
}
async function Qa(t, e, n) {
  const { key: a, options: d } = zr(e), c = d.silent === !0;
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
    const i = new TextDecoder(), o = Un(t.iv), s = Un(t.data), r = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: o },
      a,
      s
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
  const a = parseFloat(String(t)) || 0, d = parseFloat(String(e)) || 100, c = parseFloat(String(n)) || 0, i = Math.max(c, Math.min(a, d)), o = d - c;
  let s = 0;
  return o > 0 && (s = (i - c) / o * 100), s = Math.max(0, Math.min(100, s)), {
    value: a,
    min: c,
    max: d,
    clampedValue: i,
    percentage: s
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
      const c = +a[1], i = +a[2], o = +a[3], s = new Date(c, i - 1, o);
      return s.getFullYear() !== c || s.getMonth() !== i - 1 || s.getDate() !== o ? null : s;
    }
    const d = new Date(n);
    return isNaN(d.getTime()) ? null : d;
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
    let d = "", c = ".";
    for (let i = 0; i < a.length; i++)
      a[i].type === "group" && (d = a[i].value), a[i].type === "decimal" && (c = a[i].value);
    bt[e] = { groupSep: d, decimalSep: c, fmt: n };
  }
  return bt[e];
}
function Sn(t, e, n) {
  if (t == null || typeof t != "string") return "";
  let a = t.trim();
  return a === "" ? "" : (a = a.replace(/[$€£¥]/g, ""), e && (a = a.split(e).join("")), a = a.replace(/\s/g, ""), n && n !== "." && (a = a.replace(n, ".")), a = a.replace(/[^\d.-]/g, ""), a);
}
function Xa(t, e) {
  if (typeof t == "number") return isNaN(t) ? NaN : t;
  if (t == null || typeof t != "string") return NaN;
  const n = t.trim();
  if (n === "" || n === "-") return NaN;
  const a = ie(e), d = Sn(n, a.groupSep, a.decimalSep);
  if (d === "" || d === "-") return NaN;
  const c = parseFloat(d);
  return isNaN(c) ? NaN : c;
}
function nt(t, e, n = {}) {
  if (typeof t != "number" || isNaN(t) || !Number.isFinite(t)) return "";
  const a = e || "default", d = n.maxDecimals != null ? parseInt(n.maxDecimals, 10) : null, c = n.userDecimals != null ? n.userDecimals : null;
  if (d !== null) {
    const i = a + "|max:" + d;
    return bt[i] || (bt[i] = new Intl.NumberFormat(e, {
      useGrouping: !0,
      minimumFractionDigits: 0,
      maximumFractionDigits: d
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
function sn(t) {
  const e = Zt(t);
  return e ? e.split(/\s+/).filter(Boolean) : [];
}
function Ja(t) {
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
function Ya(t) {
  return !t || t.length === 0 ? "" : t.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
}
function Tn(t, e) {
  if (!e || e.length === 0) return !0;
  if (t == null) return !1;
  const n = String(t).trim().toLowerCase();
  for (let a = 0; a < e.length; a++)
    if (String(e[a]).trim().toLowerCase() === n)
      return !0;
  return !1;
}
function Za(t) {
  if (typeof t == "string") return t;
  if (t && typeof t == "object") {
    if (typeof t.href == "string") return t.href;
    if (typeof t.url == "string") return t.url;
  }
  return String(t || "");
}
function ti(t, e) {
  return e && e.method ? String(e.method).toUpperCase() : t && typeof t == "object" && t.method ? String(t.method).toUpperCase() : "GET";
}
function ei(t, e) {
  return (e || "GET") + " " + (t || "");
}
function ni(t) {
  const e = (t || "").toUpperCase();
  return e === "GET" || e === "HEAD";
}
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar.http) return;
  const t = window.fetch.bind(window), e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function a(i, o) {
    o = o || {};
    const s = Za(i), r = ti(i, o), u = ei(s, r);
    ni(r) && e.has(u) && (e.get(u).abort(), e.delete(u));
    const m = new AbortController(), p = o.signal;
    let h = null;
    p && (p.aborted ? m.abort(p.reason) : (h = function() {
      m.abort(p.reason);
    }, p.addEventListener("abort", h, { once: !0 })));
    const f = Object.assign({}, o, { signal: m.signal });
    return e.set(u, m), t(i, f).finally(function() {
      p && h && p.removeEventListener("abort", h), e.get(u) === m && e.delete(u);
    });
  }
  a.toString = function() {
    return "function fetch() { [ashlar-http wrapped] }";
  }, window.fetch = a;
  function d(i) {
    if (!i.detail || !i.detail.url) return;
    const o = i.target, s = (i.detail.method || (i.detail.body ? "POST" : "GET")).toUpperCase(), r = i.detail.key;
    r && n.has(r) && (n.get(r).abort(), n.delete(r));
    const u = new AbortController(), m = i.detail.signal;
    let p = null;
    m && (m.aborted ? u.abort(m.reason) : (p = function() {
      u.abort(m.reason);
    }, m.addEventListener("abort", p, { once: !0 }))), r && n.set(r, u);
    const h = { method: s, signal: u.signal };
    i.detail.body !== void 0 && (h.body = i.detail.body), window.fetch(i.detail.url, h).then(function(f) {
      m && p && m.removeEventListener("abort", p), r && n.get(r) === u && n.delete(r), I(o, "ashlar-http:response", {
        ok: f.ok,
        status: f.status,
        response: f
      });
    }).catch(function(f) {
      m && p && m.removeEventListener("abort", p), r && n.get(r) === u && n.delete(r), !(f && f.name === "AbortError") && I(o, "ashlar-http:error", {
        ok: !1,
        status: 0,
        error: f
      });
    });
  }
  function c(i) {
    const o = i.detail || {};
    o.all ? window.Ashlar.http.cancelAll() : o.key ? window.Ashlar.http.cancelByKey(o.key) : o.url && window.Ashlar.http.cancel(o.url);
  }
  document.addEventListener("ashlar-http:request", d), document.addEventListener("ashlar-http:cancel", c), window.Ashlar = window.Ashlar || {}, window.Ashlar.http = {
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
      window.Ashlar.http.cancelAll(), document.removeEventListener("ashlar-http:request", d), document.removeEventListener("ashlar-http:cancel", c), window.fetch = t, delete window.Ashlar.http;
    }
  };
})();
(function() {
  const t = "template[data-ashlar-include]", e = "ashlarInclude";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-include": { prop: "url", read: Q, type: "string", fallback: "", description: "URL of external HTML template to fetch and include" }
  }, a = J(n), d = /* @__PURE__ */ new Map();
  function c(i) {
    if (this.dom = i, X(this, i, a), this._held = !1, this._destroyed = !1, !this.url)
      return this;
    za(), this._held = !0;
    const o = this, s = this.url;
    let r = d.get(s);
    return r || (r = fetch(s).then(function(u) {
      if (!u.ok)
        throw new Error("HTTP error! status: " + u.status);
      return u.text();
    }).catch(function(u) {
      throw d.delete(s), u;
    }), d.set(s, r)), r.then(function(u) {
      if (o._destroyed) return;
      const m = document.createElement("template");
      m.innerHTML = u, o.dom.content.appendChild(m.content), I(o.dom, "ashlar-include:loaded", { target: o.dom, url: o.url }), o._held && (o._held = !1, Ue());
    }).catch(function(u) {
      o._destroyed || (console.error("[ashlar-include] Failed to fetch template from " + o.url + ":", u), I(o.dom, "ashlar-include:error", { target: o.dom, url: o.url, error: u }), o._held && (o._held = !1, Ue()));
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
  }, a = J(n);
  function d(c) {
    this.dom = c, X(this, c, a), this._baseAction = c.getAttribute("action") || "";
    const i = this;
    function o() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let u = 0; u < r.length; u++)
        r[u].hasAttribute("data-ashlar-initial-value") || r[u].setAttribute("data-ashlar-initial-value", r[u].getAttribute("value") || "");
    }
    function s() {
      const r = i.dom.querySelectorAll('input[type="hidden"]:not([name="_method"])');
      for (let u = 0; u < r.length; u++)
        r[u].value = r[u].getAttribute("data-ashlar-initial-value") || "";
    }
    return o(), this._onLnFill = function(r) {
      r.target === i.dom && (r.detail ? (o(), i.fill(r.detail), i._applyActionMode(r.detail)) : (i.dom.reset(), s()));
    }, this._onReset = function() {
      i._applyActionMode(null), s();
    }, c.addEventListener("ashlar-fill", this._onLnFill), c.addEventListener("reset", this._onReset), this;
  }
  d.prototype.fill = function(c) {
    const i = mn(this.dom, c);
    for (let o = 0; o < i.length; o++) {
      const s = i[o], r = s.tagName === "SELECT" || s.type === "checkbox" || s.type === "radio";
      s.dispatchEvent(new Event(r ? "change" : "input", { bubbles: !0 }));
    }
  }, d.prototype.reset = function() {
    this.dom.reset(), this._applyActionMode(null);
    const c = this.dom.elements;
    for (let i = 0; i < c.length; i++) {
      const o = c[i], s = o.tagName === "SELECT" || o.type === "checkbox" || o.type === "radio";
      o.dispatchEvent(new Event(s ? "change" : "input", { bubbles: !0 }));
    }
  }, d.prototype._ensureMethodInput = function() {
    let c = this.dom.querySelector('input[name="_method"]');
    return c || (c = document.createElement("input"), c.type = "hidden", c.name = "_method", c.value = "", this.dom.appendChild(c)), c;
  }, d.prototype._applyActionMode = function(c) {
    if (!this.dom.hasAttribute("data-ashlar-form-action-edit")) return;
    const i = c && c.id != null && c.id !== "" ? c.id : null, o = this._ensureMethodInput();
    if (i !== null) {
      const s = this._actionEdit;
      s ? this.dom.setAttribute("action", s.replace(":id", encodeURIComponent(i))) : this.dom.setAttribute("action", this._baseAction.replace(/\/$/, "") + "/" + encodeURIComponent(i)), o.value = this._actionMethod || "PUT";
    } else
      this.dom.setAttribute("action", this._baseAction), o.value = "";
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-fill", this._onLnFill), this.dom.removeEventListener("reset", this._onReset), delete this.dom[e]);
  }, z(t, e, d, "ashlar-form", {
    attributes: n
  });
})();
const zn = {
  required: "valueMissing",
  typeMismatch: "typeMismatch",
  tooShort: "tooShort",
  tooLong: "tooLong",
  patternMismatch: "patternMismatch",
  rangeUnderflow: "rangeUnderflow",
  rangeOverflow: "rangeOverflow"
};
function Kn(t, e = 0) {
  return t ? !!(t.valid && e === 0) : e === 0;
}
function ri(t) {
  return t.type === "checkbox" || t.type === "radio" ? !!t.checked : !!(t.value && t.value.trim() !== "");
}
function ai(t, e) {
  const n = [];
  if (t) {
    const a = Object.keys(zn);
    for (let d = 0; d < a.length; d++) {
      const c = a[d], i = zn[c];
      t[i] && n.push(c);
    }
  }
  if (e) {
    const a = Array.from(e);
    for (let d = 0; d < a.length; d++)
      a[d] && n.indexOf(a[d]) === -1 && n.push(a[d]);
  }
  return n;
}
(function() {
  const t = "data-ashlar-validate", e = "ashlarValidate", n = "data-ashlar-validate-errors", a = "data-ashlar-validate-error", d = "ashlar-validate-valid", c = "ashlar-validate-invalid";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const i = {
    "data-ashlar-validate": { type: "marker", description: "Activates validation on form input or field" },
    "data-ashlar-validate-errors": { type: "marker", description: "Container element holding validation error message elements" },
    "data-ashlar-validate-error": { type: "string", description: "Identifies error message template for a specific validation rule" }
  };
  function o(s) {
    this.dom = s, this._touched = !1, this._customErrors = /* @__PURE__ */ new Set();
    const r = this, u = s.tagName, m = s.type, p = u === "SELECT" || m === "checkbox" || m === "radio";
    this._onInput = function() {
      r._touched = !0, r.validate();
    }, this._onChange = function() {
      r._touched = !0, r.validate();
    }, this._onSetCustom = function(f) {
      const v = f.detail && f.detail.error;
      if (!v) return;
      r._customErrors.add(v), r._touched = !0;
      const l = r._getErrorItems();
      if (l)
        for (let g = 0; g < l.length; g++)
          l[g].key === v && l[g].el.classList.remove("hidden");
      s.classList.remove(d), s.classList.add(c), s.setAttribute("aria-invalid", "true");
    }, this._onClearCustom = function(f) {
      const v = f.detail && f.detail.error, l = r._getErrorItems();
      if (v) {
        if (r._customErrors.delete(v), l)
          for (let g = 0; g < l.length; g++)
            l[g].key === v && l[g].el.classList.add("hidden");
      } else {
        if (l)
          for (let g = 0; g < l.length; g++)
            r._customErrors.has(l[g].key) && l[g].el.classList.add("hidden");
        r._customErrors.clear();
      }
      r._touched && r.validate();
    }, p || s.addEventListener("input", this._onInput), s.addEventListener("change", this._onChange), s.addEventListener("ashlar-validate:set-custom", this._onSetCustom), s.addEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const h = s.form;
    return h && (h.hasAttribute("novalidate") || h.setAttribute("novalidate", ""), this._onFormReset = function() {
      r.reset();
    }, this._onValidateRequest = function(f) {
      r._touched = !0, !r.validate() && f.detail && f.detail.invalidFields && f.detail.invalidFields.push(r.dom);
    }, h.addEventListener("reset", this._onFormReset), h.addEventListener("ashlar-validate:request-validate", this._onValidateRequest), h._ashlarValidateGateBound || (h._ashlarValidateGateBound = !0, h.addEventListener("submit", function(f) {
      const v = { invalidFields: [] };
      I(h, "ashlar-validate:request-validate", v), v.invalidFields.length > 0 && (f.preventDefault(), v.invalidFields.sort((l, g) => l.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_PRECEDING ? -1 : 1), v.invalidFields[0].focus());
    }))), ri(s) && (this._touched = !0, this.validate()), this;
  }
  o.prototype._getErrorItems = function() {
    if (this._errorItems !== void 0) return this._errorItems;
    const s = this.dom.closest(":has(> [" + n + "])");
    if (s) {
      const r = s.querySelector("[" + n + "]");
      if (r) {
        const u = r.querySelectorAll("[" + a + "]");
        this._errorItems = [];
        for (let m = 0; m < u.length; m++)
          this._errorItems.push({
            el: u[m],
            key: u[m].getAttribute(a)
          });
        return this._errorItems;
      }
    }
    return this._errorItems = null, null;
  }, o.prototype.validate = function() {
    const s = this.dom, r = s.validity, u = Kn(r, this._customErrors.size), m = ai(r, this._customErrors), p = this._getErrorItems();
    if (p)
      for (let v = 0; v < p.length; v++) {
        const l = !m.includes(p[v].key);
        p[v].el.classList.contains("hidden") !== l && p[v].el.classList.toggle("hidden", l);
      }
    s.classList.contains(d) !== u && s.classList.toggle(d, u), s.classList.contains(c) === u && s.classList.toggle(c, !u);
    const h = u ? "false" : "true";
    return s.getAttribute("aria-invalid") !== h && s.setAttribute("aria-invalid", h), I(s, u ? "ashlar-validate:valid" : "ashlar-validate:invalid", { target: s, field: s.name, errors: m }), u;
  }, o.prototype.reset = function() {
    this._touched = !1, this._customErrors.clear(), this.dom.classList.contains(d) && this.dom.classList.remove(d), this.dom.classList.contains(c) && this.dom.classList.remove(c), this.dom.hasAttribute("aria-invalid") && this.dom.removeAttribute("aria-invalid");
    const s = this._getErrorItems();
    if (s)
      for (let r = 0; r < s.length; r++)
        s[r].el.classList.contains("hidden") || s[r].el.classList.add("hidden");
  }, Object.defineProperty(o.prototype, "isValid", {
    get: function() {
      return Kn(this.dom.validity, this._customErrors.size);
    }
  }), o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("change", this._onChange), this.dom.removeEventListener("ashlar-validate:set-custom", this._onSetCustom), this.dom.removeEventListener("ashlar-validate:clear-custom", this._onClearCustom);
    const s = this.dom.form;
    s && (this._onFormReset && s.removeEventListener("reset", this._onFormReset), this._onValidateRequest && s.removeEventListener("ashlar-validate:request-validate", this._onValidateRequest)), this.dom.classList.remove(d, c), this.dom.removeAttribute("aria-invalid"), this._errorItems = null, delete this.dom[e];
  }, z(t, e, o, "ashlar-validate", {
    attributes: i
  });
})();
(function() {
  const t = "data-ashlar-ajax", e = "ashlarAjax", n = "data-ashlar-data-coordinator-scope", a = 'button, input, select, textarea, label, summary, [role="button"], [data-ashlar-sortable-handle]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  let d = null;
  const c = {
    "data-ashlar-ajax": { type: "marker", description: "Enables AJAX interception of form submissions and anchor clicks within container" },
    "data-ashlar-data-coordinator-scope": { type: "string", description: "Excludes form from ashlar-ajax interception to let data coordinator handle submission" }
  };
  function i(f) {
    return this.dom = f, o(f), this;
  }
  i.prototype.destroy = function() {
    u(this.dom);
  };
  function o(f) {
    const v = p(f);
    s(v.links), r(v.forms);
  }
  function s(f) {
    for (const v of f) {
      if (v[e + "Trigger"] || v.hostname && v.hostname !== window.location.hostname) continue;
      const l = v.getAttribute("href");
      if (l && l.includes("#")) continue;
      const g = function(A) {
        if (!ur(A, v)) return;
        const S = A.target.closest(a);
        if (S && S !== v && v.contains(S)) return;
        A.preventDefault();
        const C = v.getAttribute("href");
        C && m("GET", C, null, v);
      };
      v.addEventListener("click", g), v[e + "Trigger"] = g;
    }
  }
  function r(f) {
    for (const v of f) {
      if (v[e + "Trigger"]) continue;
      if (v.hasAttribute(n)) {
        v[e + "ScopeWarned"] || (v[e + "ScopeWarned"] = !0, j("[ashlar-ajax] Form has data-ashlar-data-coordinator-scope — the ashlar-data-coordinator write pipeline takes precedence; skipping ajax interception for this form."));
        continue;
      }
      const l = function(g) {
        if (g.defaultPrevented) return;
        g.preventDefault();
        const A = v.method.toUpperCase(), S = v.action, C = new FormData(v);
        for (const q of v.querySelectorAll('button, input[type="submit"]'))
          q.disabled = !0;
        m(A, S, C, v, function() {
          for (const q of v.querySelectorAll('button, input[type="submit"]'))
            q.disabled = !1;
        });
      };
      v.addEventListener("submit", l), v[e + "Trigger"] = l;
    }
  }
  function u(f) {
    if (!f[e]) return;
    const v = p(f);
    for (const l of v.links)
      l[e + "Trigger"] && (l.removeEventListener("click", l[e + "Trigger"]), delete l[e + "Trigger"]);
    for (const l of v.forms)
      l[e + "Trigger"] && (l.removeEventListener("submit", l[e + "Trigger"]), delete l[e + "Trigger"]);
    delete f[e];
  }
  function m(f, v, l, g, A) {
    if (G(g, "ashlar-ajax:before-start", { method: f, url: v }).defaultPrevented) return;
    f === "GET" && d && d(), I(g, "ashlar-ajax:start", { method: f, url: v }), g.classList.add("ashlar-ajax--loading");
    const C = document.createElement("span");
    C.className = "ashlar-ajax-spinner", g.appendChild(C);
    function q() {
      g.classList.remove("ashlar-ajax--loading");
      const T = g.querySelector(".ashlar-ajax-spinner");
      T && T.remove(), A && A();
    }
    let y = v;
    const b = document.querySelector('meta[name="csrf-token"]'), E = b ? b.getAttribute("content") : null;
    l instanceof FormData && E && l.append("_token", E);
    const w = {
      method: f,
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    };
    if (E && (w.headers["X-CSRF-TOKEN"] = E), f === "GET" && l) {
      const T = new URLSearchParams(l);
      y = v + (v.includes("?") ? "&" : "?") + T.toString();
    } else f !== "GET" && l && (w.body = l);
    let _ = null;
    if (f === "GET") {
      const T = new AbortController();
      w.signal = T.signal, _ = function() {
        d = null, T.abort(), q(), I(g, "ashlar-ajax:aborted", { method: f, url: y });
      }, d = _;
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
      _ && d === _ && (d = null);
      const L = T.status, k = T.data, x = T.parseError;
      if (T.ok && !x) {
        if (k && k.title && (document.title = k.title), k && k.content)
          for (const D in k.content) {
            const O = document.getElementById(D);
            O && (O.innerHTML = k.content[D]);
          }
        if (g.tagName === "A") {
          const D = g.getAttribute("href");
          D && window.history.pushState({ ajax: !0 }, "", D);
        } else g.tagName === "FORM" && g.method.toUpperCase() === "GET" && window.history.pushState({ ajax: !0 }, "", y);
        I(g, "ashlar-ajax:success", { method: f, url: y, data: k });
      } else
        I(g, "ashlar-ajax:error", {
          method: f,
          url: y,
          status: L,
          data: k,
          error: x || null
        });
      q(), I(g, "ashlar-ajax:complete", { method: f, url: y });
    }).catch(function(T) {
      T && T.name === "AbortError" || (_ && d === _ && (d = null), I(g, "ashlar-ajax:error", { method: f, url: y, status: 0, data: null, error: T }), q(), I(g, "ashlar-ajax:complete", { method: f, url: y }));
    });
  }
  function p(f) {
    const v = { links: [], forms: [] };
    return f.tagName === "A" && f.getAttribute(t) !== "false" ? v.links.push(f) : f.tagName === "FORM" && f.getAttribute(t) !== "false" ? v.forms.push(f) : (v.links = Array.from(f.querySelectorAll('a:not([data-ashlar-ajax="false"])')), v.forms = Array.from(f.querySelectorAll('form:not([data-ashlar-ajax="false"])'))), v;
  }
  const h = z(t, e, i, "ashlar-ajax", {
    attributes: c,
    // Links and forms that arrive inside a live root, which is what every swap does.
    onSubtreeChange: function(f, v) {
      if (f.getAttribute(t) !== "false")
        for (const l of v.addedNodes)
          l.nodeType === 1 && o(l);
    }
  });
  h.destroy = u;
})();
function ii(t, { isHydration: e = !1, hasPrimaryRegion: n = !1, primaryMatch: a = null } = {}) {
  const d = n ? !a : !t.some((r) => r.match), c = [], i = [];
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
  const s = i.find((r) => r.regionKey === "__primary__") || i[0] || null;
  return { notFound: d, clears: c, swaps: i, owner: s };
}
function re(t) {
  if (!t || typeof t != "string") return "";
  let e = t.trim().replace(/\/+$/, "");
  return !e || e === "/" ? "" : e.startsWith("/") ? e : "/" + e;
}
function si(t, e) {
  const n = re(e);
  if (!n) return t && t.replace(/\/+$/, "") || "/";
  const a = (t || "/").replace(/\/+$/, "") || "/";
  return a === n ? "/" : a.startsWith(n + "/") ? a.slice(n.length).replace(/\/+$/, "") || "/" : a;
}
function Wr(t, e) {
  const n = re(e);
  if (!n) return t || "/";
  const a = t || "/", d = a.indexOf("#"), c = d !== -1 ? a.slice(0, d) : a, i = d !== -1 ? a.slice(d) : "", o = c.indexOf("?"), s = o !== -1 ? c.slice(0, o) : c, r = o !== -1 ? c.slice(o) : "";
  let u;
  if (s === n)
    u = n + "/";
  else if (s.startsWith(n + "/"))
    u = s;
  else {
    const m = s.startsWith("/") ? s : "/" + s;
    u = m === "/" ? n + "/" : n + m;
  }
  return u + r + i;
}
function on() {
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
const Vr = {
  navigate: function(t) {
    se(t, { historyAction: "push" });
  },
  replace: function(t) {
    se(t, { historyAction: "replace" });
  },
  base: function() {
    return on();
  },
  toUrl: function(t) {
    return Wr(t, on());
  },
  current: function() {
    return Le === null ? null : {
      path: Le,
      fullPath: Qr,
      base: Xr,
      params: Jr,
      query: Yr,
      route: Zr,
      regions: $r
    };
  }
}, kn = "data-ashlar-route", Gr = "ashlarRoute";
typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.router = Vr);
function He(t) {
  aa(t), ra(t), pt.size > 0 && na();
}
const oi = {
  "data-ashlar-route": { effect: He, type: "string", description: "URL path pattern matched by this route template" },
  "data-ashlar-route-target": { effect: He, type: "string", description: "Target outlet element selector where route content is rendered" },
  "data-ashlar-route-title": { effect: He, type: "string", description: "Document title template set when route is activated" },
  "data-ashlar-route-keep": { type: "boolean", fallback: !1, description: "Preserve mounted DOM nodes in memory instead of rebuilding" },
  "data-ashlar-router-base": { type: "string", description: 'Base URL prefix for subdirectory routing (e.g. "/spa")' },
  "data-ashlar-router-hydrate": { type: "boolean", fallback: !1, description: "Hydrate existing DOM content on initial router boot" }
}, pt = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new WeakMap();
let $r = /* @__PURE__ */ new Map(), jn = !1, Le = null, Qr = null, Xr = "", Jr = {}, Yr = {}, Zr = null, ln = !1;
function Wn(t, e, n) {
  ln ? queueMicrotask(function() {
    I(t, e, n);
  }) : I(t, e, n);
}
function Cn(t) {
  try {
    const o = new URL(t, window.location.origin);
    t = o.pathname + o.search + o.hash;
  } catch {
  }
  let [e] = t.split("#"), [n, a] = e.split("?");
  const d = {};
  if (a) {
    const o = new URLSearchParams(a);
    for (const [s, r] of o.entries())
      d[s] = r;
  }
  const c = on();
  return { path: si(n, c), query: d, base: c };
}
function ta(t, e) {
  if (t.pattern === "*") return 1;
  if (e.pattern === "*") return -1;
  const n = t.segments, a = e.segments, d = Math.max(n.length, a.length);
  for (let c = 0; c < d; c++) {
    const i = n[c], o = a[c];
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
function ea(t, e) {
  const n = t.split("/").filter(Boolean);
  for (const a of e) {
    if (a.pattern === "*")
      return {
        route: a,
        params: { wildcard: t }
      };
    const d = a.segments, c = {};
    let i = !0;
    if (!(n.length > d.length && d[d.length - 1] !== "*")) {
      for (let o = 0; o < d.length; o++) {
        const s = d[o], r = n[o];
        if (s === "*") {
          c.wildcard = n.slice(o).join("/");
          break;
        }
        if (r === void 0) {
          i = !1;
          break;
        }
        if (s.startsWith(":"))
          c[s.slice(1)] = decodeURIComponent(r);
        else if (s !== r) {
          i = !1;
          break;
        }
      }
      if (i && (d.indexOf("*") !== -1 || n.length <= d.length))
        return { route: a, params: c };
    }
  }
  return null;
}
function cn(t, e = {}) {
  const n = e.warn !== !1;
  if (t !== "__primary__") {
    const d = document.getElementById(t);
    return !d && n && j(`[ashlar-router] Explicit target element #${t} not found in DOM`), d;
  }
  const a = document.querySelector("[data-ashlar-outlet]") || document.querySelector("main");
  return !a && n && j("[ashlar-router] Default outlet (element with [data-ashlar-outlet] or <main>) not found in DOM"), a;
}
function Vn(t) {
  if (!t) return;
  const e = Array.from(t.querySelectorAll("*")), n = [t].concat(e);
  for (const d of n)
    for (const c of Object.keys(d))
      if (c.startsWith("ashlar") && d[c] && typeof d[c].destroy == "function")
        try {
          d[c].destroy();
        } catch (i) {
          console.error(`[ashlar-router] Error destroying component ${c} on element:`, d, i);
        }
  const a = document.querySelectorAll('[data-ashlar-popover="open"]');
  for (const d of a) {
    const c = d.ashlarPopover;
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
  const n = t.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(n) && !/^https?:/i.test(n)) {
    j("[ashlar-router] Refusing non-HTTP navigation URL:", t);
    return;
  }
  const { path: a, query: d, base: c } = Cn(t), i = Wr(t, c), o = /* @__PURE__ */ new Map();
  for (const [l, g] of pt)
    o.set(l, ea(a, g.sorted));
  const s = o.get("__primary__") || null, r = cn("__primary__", { warn: !!s }), u = pt.has("__primary__"), m = [];
  for (const [l, g] of o) {
    const A = l === "__primary__" ? r : cn(l, { warn: !1 }), S = !A && !!(s && s.route && s.route.templateNode && s.route.templateNode.content && s.route.templateNode.content.querySelector("#" + CSS.escape(l)));
    !A && !S && g && j(`[ashlar-router] Explicit target element #${l} not found in DOM`), m.push({
      regionKey: l,
      match: g,
      targetEl: A,
      isPending: S,
      hasKeep: !!A && A.hasAttribute("data-ashlar-route-keep"),
      hasHydrate: !!A && A.hasAttribute("data-ashlar-router-hydrate"),
      hasChildren: !!A && A.children.length > 0,
      mountedTemplate: A && ze.get(A) || null
    });
  }
  const p = ii(m, {
    isHydration: !!e.isHydration,
    hasPrimaryRegion: u,
    primaryMatch: s
  });
  if (p.notFound) {
    Wn(document.body, "ashlar-router:not-found", { path: a });
    return;
  }
  if (G(r || document.body, "ashlar-router:before-navigate", {
    from: Le,
    to: i,
    path: a,
    params: s ? s.params : {},
    query: d
  }).defaultPrevented) return;
  e.historyAction === "push" ? window.history.pushState(null, "", i) : e.historyAction === "replace" && window.history.replaceState(null, "", i);
  const f = function() {
    for (const l of p.clears)
      Vn(l.targetEl), l.targetEl.replaceChildren(), ze.delete(l.targetEl);
    for (const l of p.swaps) {
      if ((l.isPending || !l.targetEl || !document.contains(l.targetEl)) && (l.targetEl = l.regionKey === "__primary__" ? r : document.getElementById(l.regionKey)), !l.targetEl) {
        j(`[ashlar-router] Target element #${l.regionKey} could not be resolved`);
        continue;
      }
      if (l.skipMount || (Vn(l.targetEl), l.targetEl.replaceChildren(l.match.route.templateNode.content.cloneNode(!0))), ze.set(l.targetEl, l.match.route.templateNode), p.owner && l.regionKey === p.owner.regionKey) {
        if (l.match.route.title) {
          let g = l.match.route.title;
          if (l.match.params)
            for (const [A, S] of Object.entries(l.match.params))
              g = g.replace(new RegExp("\\{\\{\\s*" + A + "\\s*\\}\\}", "g"), S);
          document.title = g;
        }
        if (!e.isHydration) {
          l.targetEl.hasAttribute("tabindex") || l.targetEl.setAttribute("tabindex", "-1");
          const g = l.targetEl.querySelector("h1, h2, h3, h4, h5, h6");
          g ? (g.setAttribute("tabindex", "-1"), g.focus()) : l.targetEl.focus(), l.regionKey === "__primary__" && l.targetEl.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      Wn(l.targetEl, "ashlar-router:navigated", {
        path: a,
        fullPath: i,
        base: c,
        params: l.match.params,
        query: d,
        route: l.match.route,
        target: l.targetEl,
        region: l.regionKey,
        isHydration: !!e.isHydration
      });
    }
    Le = a, Qr = i, Xr = c, Yr = d, Zr = s ? s.route : null, Jr = s ? s.params : {}, $r = new Map(
      Array.from(o.entries()).map(([l, g]) => [l, g ? { route: g.route, params: g.params } : null])
    );
  }, v = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.startViewTransition && !e.isHydration && !v ? document.startViewTransition(f) : f();
}
function li(t) {
  const e = t.target.closest("a");
  if (!e || !ur(t, e)) return;
  const n = e.getAttribute("href"), { path: a } = Cn(n);
  for (const d of pt.values())
    if (ea(a, d.sorted)) {
      t.preventDefault(), se(n, { historyAction: "push" });
      return;
    }
}
function ci(t, e) {
  const n = Object.keys(t), a = Object.keys(e);
  if (n.length !== a.length) return !1;
  for (let d = 0; d < n.length; d++) {
    const c = n[d];
    if (t[c] !== e[c]) return !1;
  }
  return !0;
}
function di() {
  const t = window.location.pathname + window.location.search, e = Vr.current();
  if (e && e.path != null) {
    const n = Cn(t);
    if (e.path === n.path && ci(e.query, n.query))
      return;
  }
  se(t, { historyAction: "skip" });
}
function na() {
  jn || (jn = !0, mt(function() {
    document.addEventListener("click", li), window.addEventListener("popstate", di), ln = !0;
    const t = window.location.pathname + window.location.search + window.location.hash;
    se(t, { historyAction: "replace", isHydration: !0 }), ln = !1;
  }, "ashlar-router"));
}
function ra(t) {
  const e = t.getAttribute(kn);
  if (!e) return;
  const n = t.getAttribute("data-ashlar-route-target") || null;
  if (n === "__primary__") {
    j(`[ashlar-router] "__primary__" is a reserved region key and cannot be used as data-ashlar-route-target. Route "${e}" rejected.`);
    return;
  }
  const a = n || "__primary__";
  pt.has(a) || pt.set(a, { routes: /* @__PURE__ */ new Map(), sorted: [] });
  const d = pt.get(a);
  if (d.routes.has(e)) {
    j(`[ashlar-router] Duplicate route pattern registered: "${e}" in region "${a}"`);
    return;
  }
  const c = t.getAttribute("data-ashlar-route-title"), i = e.split("/").filter(Boolean), o = {
    pattern: e,
    segments: i,
    target: n,
    title: c,
    templateNode: t
  }, s = cn(a);
  s && s.contains(t) && j(`[ashlar-router] Route template with pattern "${e}" is declared inside its own outlet element:`, t), d.routes.set(e, o), d.sorted = Array.from(d.routes.values()).sort(ta);
}
function aa(t) {
  const e = t.getAttribute(kn);
  if (!e) return;
  const a = t.getAttribute("data-ashlar-route-target") || null || "__primary__", d = pt.get(a);
  d && (d.routes.delete(e), d.sorted = Array.from(d.routes.values()).sort(ta), d.routes.size === 0 && pt.delete(a));
}
function ia(t) {
  return this.dom = t, ra(t), this;
}
ia.prototype.destroy = function() {
  aa(this.dom), delete this.dom[Gr];
};
z(kn, Gr, ia, "ashlar-router", {
  attributes: oi,
  onInit: function() {
    pt.size > 0 && na();
  }
});
(function() {
  const t = "data-ashlar-modal", e = "ashlarModal", n = "data-ashlar-modal-for", a = "data-ashlar-modal-close";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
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
  function o() {
    i || (i = function(m) {
      if (Dt(m)) return;
      const p = m.target.closest("[" + n + "]");
      if (!p || fn(p)) return;
      const h = p.getAttribute(n);
      if (!h) return;
      const f = document.getElementById(h);
      !f || !f[e] || (m.preventDefault(), p.hasAttribute("data-ashlar-modal-mode") ? f.setAttribute("data-ashlar-modal-mode", p.getAttribute("data-ashlar-modal-mode")) : f.hasAttribute("data-ashlar-modal-mode") && f.setAttribute("data-ashlar-modal-mode", "new"), f.setAttribute(t, "open"));
    }, document.addEventListener("click", i));
  }
  function s() {
    c.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function r(m) {
    this.dom = m, this.isOpen = m.getAttribute(t) === "open";
    const p = this;
    return this._onRequestOpen = function() {
      p.dom.setAttribute(t, "open");
    }, this._onRequestClose = function() {
      p.dom.setAttribute(t, "close");
    }, this._onCancel = function(h) {
      h.preventDefault(), p.dom.setAttribute(t, "close");
    }, this._onClose = function() {
      !p.isOpen || p.dom.getAttribute(t) !== "open" || p.dom.open || (p._isNativeClosing = !0, p.dom.setAttribute(t, "close"));
    }, this._onClickClose = function(h) {
      const f = h.target.closest("[" + a + "]");
      f && p.dom.contains(f) && (h.preventDefault(), p.dom.setAttribute(t, "close"));
    }, this.dom.addEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.addEventListener("cancel", this._onCancel), this.dom.addEventListener("close", this._onClose), this.dom.addEventListener("click", this._onClickClose), c.add(this), o(), this.isOpen && (typeof this.dom.showModal == "function" && this.dom.showModal(), document.body.classList.add("ashlar-modal-open"), I(this.dom, "ashlar-modal:open", { modalId: this.dom.id, target: this.dom })), this;
  }
  r.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, r.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, r.prototype.toggle = function() {
    const m = this.dom.getAttribute(t);
    this.dom.setAttribute(t, m === "open" ? "close" : "open");
  }, r.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this.dom.removeEventListener("ashlar-modal:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-modal:request-close", this._onRequestClose), this.dom.removeEventListener("cancel", this._onCancel), this.dom.removeEventListener("close", this._onClose), this.dom.removeEventListener("click", this._onClickClose), c.delete(this), s(), this.isOpen) {
        const m = this.dom;
        Array.prototype.some.call(
          document.querySelectorAll("[" + t + '="open"]'),
          function(h) {
            return h !== m;
          }
        ) || document.body.classList.remove("ashlar-modal-open");
      }
      delete this.dom[e];
    }
  };
  function u(m) {
    const p = m[e];
    if (!p) return;
    const h = !!p._isNativeClosing;
    p._isNativeClosing = !1;
    const v = m.getAttribute(t) === "open";
    if (v === p.isOpen) {
      v && m.isConnected && !m.open && typeof m.showModal == "function" && m.showModal();
      return;
    }
    if (v) {
      if (G(m, "ashlar-modal:before-open", { modalId: m.id, target: m }).defaultPrevented) {
        m.setAttribute(t, "close");
        return;
      }
      p.isOpen = !0, document.body.classList.add("ashlar-modal-open"), typeof m.showModal == "function" && m.showModal();
      const g = m.querySelector("[autofocus]");
      if (g && ee(g))
        g.focus();
      else {
        const A = m.querySelectorAll('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'), S = Array.prototype.find.call(A, ee);
        if (S) S.focus();
        else {
          const C = m.querySelectorAll("a[href], button:not([disabled])"), q = Array.prototype.find.call(C, ee);
          q && q.focus();
        }
      }
      I(m, "ashlar-modal:open", { modalId: m.id, target: m });
    } else {
      if (!h && G(m, "ashlar-modal:before-close", { modalId: m.id, target: m }).defaultPrevented) {
        m.setAttribute(t, "open");
        return;
      }
      p.isOpen = !1, m.hasAttribute("data-ashlar-modal-mode") && m.setAttribute("data-ashlar-modal-mode", "new"), typeof m.close == "function" && m.open && m.close(), document.querySelector("[" + t + '="open"]') || document.body.classList.remove("ashlar-modal-open"), I(m, "ashlar-modal:close", { modalId: m.id, target: m });
    }
  }
  z(t, e, r, "ashlar-modal", {
    attributes: d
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
    const m = u.getAttribute("href"), p = qt(m);
    for (const h in p) {
      const f = document.getElementById(h);
      if (f && f.ashlarModal) {
        if (!En(r)) return;
        ft(h, p[h]), f.ashlarModal.isOpen || I(f, "ashlar-modal:request-open", {});
        return;
      }
    }
  });
  function a(r) {
    !r || !r.ashlarModal || !r.ashlarModal.isOpen && r.getAttribute("data-ashlar-modal") !== "open" && I(r, "ashlar-modal:request-open", {});
  }
  function d(r) {
    if (!r || !r.id || !location.hash) return;
    const u = qt(location.hash);
    r.id in u && (r.ashlarModal ? a(r) : queueMicrotask(function() {
      r.isConnected && r.ashlarModal && r.id in qt(location.hash) && a(r);
    }));
  }
  function c() {
    const r = location.hash;
    if (!r) return;
    const u = qt(r);
    for (const m in u) {
      const p = document.getElementById(m);
      p && d(p);
    }
  }
  function i(r) {
    const u = document.querySelectorAll("[data-ashlar-dropdown]");
    for (let p = 0; p < u.length; p++) {
      const h = u[p];
      r && r.contains(h) || h.querySelector('[data-ashlar-toggle="open"]') && h.dispatchEvent(new CustomEvent("ashlar-dropdown:request-close", { bubbles: !1 }));
    }
    const m = document.querySelectorAll('[data-ashlar-popover="open"]');
    for (let p = 0; p < m.length; p++) {
      const h = m[p];
      r && r.contains(h) || h.dispatchEvent(new CustomEvent("ashlar-popover:request-close", { bubbles: !1 }));
    }
  }
  function o() {
    if (typeof window > "u" || typeof window.matchMedia != "function" || !window.matchMedia("(max-width: 767.98px)").matches) return;
    const r = document.querySelectorAll('.app-sidebar[data-ashlar-toggle="open"], aside[id][data-ashlar-toggle="open"]');
    for (let u = 0; u < r.length; u++) {
      const m = r[u], p = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(m.id) : m.id;
      (m.classList.contains("app-sidebar") || m.parentElement && m.parentElement.querySelector('.app-scrim, [data-ashlar-toggle-for="' + p + '"][data-ashlar-toggle-action="close"]')) && m.dispatchEvent(new CustomEvent("ashlar-toggle:request-close", { bubbles: !1 }));
    }
  }
  window.addEventListener("hashchange", c), document.addEventListener("ashlar-router:navigated", function(r) {
    c(), r && r.detail && !r.detail.isHydration && (i(null), r.detail.region === "__primary__" && o());
  }), document.addEventListener("ashlar-modal:open", function(r) {
    i(r && r.target ? r.target : null);
  }), De({
    query: "[data-ashlar-modal]",
    onInit: d
  }), document.addEventListener("ashlar-modal:close", function(r) {
    const u = r.target;
    u && u.id && lt(u.id) !== null && ft(u.id, null);
  }), document.addEventListener("ashlar-ajax:success", function(r) {
    const m = (r.detail || {}).data;
    if (m && m.message) {
      const h = m.message;
      I(window, "ashlar-toast:enqueue", {
        type: h.type || "success",
        title: h.title || "",
        message: typeof h == "string" ? h : h.body || ""
      });
    }
    const p = r.target.closest("[data-ashlar-modal]");
    p && p.ashlarModal && (p.id && lt(p.id) !== null && ft(p.id, null), I(p, "ashlar-modal:request-close", {}));
  }), document.addEventListener("ashlar-ajax:error", function(r) {
    const m = (r.detail || {}).data;
    if (m && m.message) {
      const p = m.message;
      I(window, "ashlar-toast:enqueue", {
        type: p.type || "error",
        title: p.title || "",
        message: typeof p == "string" ? p : p.body || ""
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
  }, z(t, e, s, "ashlar-ui-coordinator", {
    attributes: n,
    onInit: c
  });
})();
function ui(t, e) {
  if (!t) return 0;
  if (e <= 0)
    return t.startsWith("-") ? 1 : 0;
  let n = e, a = 0;
  for (let d = 0; d < t.length && n > 0; d++)
    a = d + 1, /[0-9]/.test(t[d]) && n--;
  return n > 0 && (a = t.length), a;
}
(function() {
  const t = "data-ashlar-number", e = "ashlarNumber";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(u) {
    const m = u[e];
    m && (m.isTextElement ? m._initTextElement() : isNaN(m.value) || m._displayFormatted(m.value));
  }
  const a = {
    "data-ashlar-number": { type: "marker", effect: n, description: "Activates localized number formatting on input or text element" },
    "data-ashlar-value": { type: "float", effect: n, description: "Raw unformatted numeric value" },
    "data-ashlar-number-decimals": { type: "integer", fallback: 0, min: 0, max: 20, effect: n, description: "Number of decimal fraction digits" },
    "data-ashlar-number-min": { type: "float", effect: n, description: "Minimum allowed numeric value" },
    "data-ashlar-number-max": { type: "float", effect: n, description: "Maximum allowed numeric value" }
  }, d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), c = /* @__PURE__ */ new Set();
  let i = !1;
  function o() {
    Gt(), !i && (i = !0, document.addEventListener("ashlar-core:locale-change", function() {
      c.forEach(function(u) {
        u.isTextElement ? u._formatTextContent() : isNaN(u.value) || u._displayFormatted(u.value);
      });
    }));
  }
  function s(u) {
    if (u[e]) return u[e];
    u[e] = this, this.dom = u;
    const m = this;
    if (c.add(this), o(), u.tagName !== "INPUT")
      return this.isTextElement = !0, this._animating = !1, this._onCountStart = function(f) {
        f.target === u && (m._animating = !0);
      }, this._onCountDone = function(f) {
        f.target === u && (m._animating = !1, m._formatTextContent());
      }, u.addEventListener("ashlar-count:start", this._onCountStart), u.addEventListener("ashlar-count:done", this._onCountDone), this._initTextElement(), this;
    const p = document.createElement("input");
    p.type = "hidden", p.name = u.name, u.removeAttribute("name"), u.hasAttribute("data-ashlar-fill-as") && p.setAttribute("data-ashlar-fill-as", u.getAttribute("data-ashlar-fill-as")), u.type = "text", u.setAttribute("inputmode", "decimal"), u.insertAdjacentElement("afterend", p), this._hidden = p, Object.defineProperty(p, "value", {
      get: function() {
        return d.get.call(p);
      },
      set: function(f) {
        if (d.set.call(p, f), f !== "" && !isNaN(parseFloat(f))) {
          const v = m.dom.getAttribute("data-ashlar-number-decimals");
          m._setDisplayRaw(nt(parseFloat(f), Z(m.dom), { maxDecimals: v }));
        } else
          m._setDisplayRaw("");
        m.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), gn(u, d, {
      get: function() {
        return d.get.call(u);
      },
      set: function(f) {
        if (f === "") {
          m._setDisplayRaw(""), m._setHiddenRaw(""), u.dispatchEvent(new Event("input", { bubbles: !0 }));
          return;
        }
        const v = typeof f == "number" ? f : parseFloat(String(f));
        if (isNaN(v))
          m._setDisplayRaw(String(f)), m._setHiddenRaw("");
        else {
          m._setHiddenRaw(v);
          const l = u.getAttribute("data-ashlar-number-decimals");
          m._setDisplayRaw(nt(v, Z(u), { maxDecimals: l }));
        }
        u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }), this._onInput = function() {
      m._handleInput();
    }, u.addEventListener("input", this._onInput), this._onKeyDown = function(f) {
      if (f.key !== "Backspace") return;
      const v = u.selectionStart, l = u.selectionEnd;
      if (v !== l || v === 0) return;
      const g = ie(Z(u)), A = d.get.call(u), S = A[v - 1];
      if (S === g.groupSep || /\s/.test(S)) {
        f.preventDefault();
        const C = v - 2 >= 0 ? v - 2 : 0, q = A.slice(0, C) + A.slice(v);
        d.set.call(u, q), u.setSelectionRange(C, C), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }, u.addEventListener("keydown", this._onKeyDown), this._onPaste = function(f) {
      f.preventDefault();
      const v = (f.clipboardData || window.clipboardData).getData("text"), l = Xa(v, Z(u));
      m.value = isNaN(l) ? NaN : l;
    }, u.addEventListener("paste", this._onPaste);
    const h = u.value;
    if (h !== "") {
      const f = parseFloat(h);
      if (!isNaN(f)) {
        const v = u.getAttribute("data-ashlar-number-decimals");
        this._setHiddenRaw(f), this._setDisplayRaw(nt(f, Z(u), { maxDecimals: v })), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }
    }
    return u.form && (this._onFormReset = function() {
      setTimeout(function() {
        const f = u.defaultValue;
        if (f !== "") {
          const v = parseFloat(f);
          if (!isNaN(v)) {
            const l = u.getAttribute("data-ashlar-number-decimals");
            m._setHiddenRaw(v), m._setDisplayRaw(nt(v, Z(u), { maxDecimals: l })), u.dispatchEvent(new Event("input", { bubbles: !0 }));
            return;
          }
        }
        m._setHiddenRaw(""), m._setDisplayRaw(""), u.dispatchEvent(new Event("input", { bubbles: !0 }));
      }, 0);
    }, u.form.addEventListener("reset", this._onFormReset)), this;
  }
  s.prototype._initTextElement = function() {
    const u = this.dom;
    let m = u.getAttribute("data-ashlar-value"), p = u.getAttribute("data-ashlar-number");
    const h = p !== null && p !== "" && p !== "true", f = this._autoValue && m !== null && m === this._mirrorValue;
    f && (h || u.textContent !== this._formattedText) && (m = null);
    let v = null;
    const l = u.tagName === "DATA" ? u.getAttribute("value") : null;
    m !== null && m !== "" ? v = m : l !== null && l !== "" ? v = l : h ? v = p : v = u.textContent.trim();
    const g = parseFloat(v);
    if (isNaN(g))
      this._rawValue = null;
    else {
      if (this._rawValue = g, !u.hasAttribute("data-ashlar-value") || f) {
        const A = String(g);
        this._autoValue = !0, this._mirrorValue = A, u.getAttribute("data-ashlar-value") !== A && u.setAttribute("data-ashlar-value", A);
      }
      this._formatTextContent();
    }
  }, s.prototype._formatTextContent = function() {
    if (!this._animating && this._rawValue !== null && !isNaN(this._rawValue)) {
      const u = this.dom.getAttribute("data-ashlar-number-decimals"), m = nt(this._rawValue, Z(this.dom), { maxDecimals: u });
      this._formattedText = m, this.dom.textContent !== m && (this.dom.textContent = m);
    }
  }, s.prototype._handleInput = function() {
    const u = this.dom, m = d.get.call(u);
    if (m === "") {
      this._setHiddenRaw(""), I(u, "ashlar-number:input", { value: NaN, formatted: "" });
      return;
    }
    if (m === "-") {
      this._setHiddenRaw(""), I(u, "ashlar-number:input", { value: NaN, formatted: "-" });
      return;
    }
    const p = u.selectionStart;
    let h = 0;
    for (let w = 0; w < p; w++)
      /[0-9]/.test(m[w]) && h++;
    const f = Z(u), v = ie(f);
    let l = m, g = Sn(m, v.groupSep, v.decimalSep), A = parseFloat(g);
    if (isNaN(A)) {
      this._setHiddenRaw(""), I(u, "ashlar-number:input", { value: NaN, formatted: m });
      return;
    }
    const S = u.getAttribute("data-ashlar-number-decimals"), C = g.indexOf(".");
    if (S !== null && C !== -1) {
      const w = parseInt(S, 10), _ = g.slice(C + 1);
      if (w === 0)
        g = g.slice(0, C), l = l.split(v.decimalSep)[0], A = parseFloat(g), this._setDisplayRaw(l);
      else if (_.length > w) {
        g = g.slice(0, C + 1 + w);
        const T = l.split(v.decimalSep);
        l = T[0] + v.decimalSep + T[1].slice(0, w), A = parseFloat(g), this._setDisplayRaw(l);
      }
    }
    const q = u.getAttribute("data-ashlar-number-max");
    if (q !== null && A > parseFloat(q)) {
      const w = parseFloat(q), _ = nt(w, f, { maxDecimals: S });
      this._setDisplayRaw(_), this._setHiddenRaw(w), u.setSelectionRange(_.length, _.length), I(u, "ashlar-number:input", { value: w, formatted: _ });
      return;
    }
    if (l.endsWith(v.decimalSep) || v.decimalSep !== "." && l.endsWith(".")) {
      this._setHiddenRaw(A), I(u, "ashlar-number:input", { value: A, formatted: l });
      return;
    }
    const y = g.indexOf(".");
    if (y !== -1 && g.slice(y + 1).endsWith("0")) {
      this._setHiddenRaw(A), I(u, "ashlar-number:input", { value: A, formatted: l });
      return;
    }
    let b;
    if (S !== null)
      b = nt(A, f, { maxDecimals: S });
    else {
      const w = y !== -1 ? g.slice(y + 1).length : 0;
      b = nt(A, f, { userDecimals: w });
    }
    this._setDisplayRaw(b);
    const E = ui(b, h);
    u.setSelectionRange(E, E), this._setHiddenRaw(A), I(u, "ashlar-number:input", { value: A, formatted: b });
  }, s.prototype._setHiddenRaw = function(u) {
    this._hidden && d.set.call(this._hidden, String(u));
  }, s.prototype._setDisplayRaw = function(u) {
    this.isTextElement ? this.dom.textContent = String(u) : d.set.call(this.dom, String(u));
  }, s.prototype._displayFormatted = function(u) {
    if (this.isTextElement)
      this._formatTextContent();
    else {
      const m = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(u, Z(this.dom), { maxDecimals: m }));
    }
  }, Object.defineProperty(s.prototype, "value", {
    get: function() {
      if (this.isTextElement)
        return this._rawValue;
      const u = d.get.call(this._hidden);
      return u === "" ? NaN : parseFloat(u);
    },
    set: function(u) {
      const m = typeof u == "number" ? u : parseFloat(u);
      if (this.isTextElement) {
        isNaN(m) ? (this._rawValue = null, this.dom.textContent = "") : (this._rawValue = m, this.dom.setAttribute("data-ashlar-value", String(m)), this._formatTextContent());
        return;
      }
      if (isNaN(m)) {
        this._setDisplayRaw(""), this._setHiddenRaw(""), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
        return;
      }
      this._setHiddenRaw(m);
      const p = this.dom.getAttribute("data-ashlar-number-decimals");
      this._setDisplayRaw(nt(m, Z(this.dom), { maxDecimals: p })), this.dom.dispatchEvent(new Event("input", { bubbles: !0 }));
    }
  }), Object.defineProperty(s.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : d.get.call(this.dom);
    }
  }), s.prototype.destroy = function() {
    this.dom[e] && (c.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement ? (this.dom.removeEventListener("ashlar-count:start", this._onCountStart), this.dom.removeEventListener("ashlar-count:done", this._onCountDone)) : (this._onFormReset && this.dom.form && this.dom.form.removeEventListener("reset", this._onFormReset), this.dom.removeEventListener("input", this._onInput), this.dom.removeEventListener("keydown", this._onKeyDown), this.dom.removeEventListener("paste", this._onPaste), this._hidden && (this.dom.name = this._hidden.name, this._hidden.remove()), this.dom.type = "number", this.dom.removeAttribute("inputmode")), delete this.dom[e]);
  };
  function r(u) {
    const m = u[e];
    !m || !m.isTextElement || m._animating || u.textContent !== m._formattedText && (m._autoValue && u.removeAttribute("data-ashlar-value"), m._initTextElement());
  }
  z(t, e, s, "ashlar-number", {
    attributes: a,
    extraAttributes: ["lang"],
    onAttributeChange: n,
    onSubtreeChange: r
  });
})();
const dn = /^(short|medium|long)(\s+datetime)?$/, hi = {
  short: { dateStyle: "short" },
  medium: { dateStyle: "medium" },
  long: { dateStyle: "long" },
  "short datetime": { dateStyle: "short", timeStyle: "short" },
  "medium datetime": { dateStyle: "medium", timeStyle: "short" },
  "long datetime": { dateStyle: "long", timeStyle: "short" }
};
function fi(t) {
  return !t || t === "" ? { dateStyle: "medium" } : String(t).trim().match(dn) ? hi[t.trim()] : null;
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
  const d = [];
  for (let r = 0; r < 3; r++) {
    const u = parseInt(a[r], 10);
    if (isNaN(u)) return null;
    d.push(u);
  }
  let c, i, o;
  n === "." ? (c = d[0], i = d[1], o = d[2]) : n === "/" ? (i = d[0], c = d[1], o = d[2]) : a[0].length === 4 ? (o = d[0], i = d[1], c = d[2]) : (c = d[0], i = d[1], o = d[2]), o < 100 && (o += o < 50 ? 2e3 : 1900);
  const s = new Date(o, i - 1, c);
  return s.getFullYear() !== o || s.getMonth() !== i - 1 || s.getDate() !== c ? null : s;
}
function Ke(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime()) || !e || typeof e != "string") return "";
  const d = t.getDate(), c = t.getMonth(), i = t.getFullYear(), o = t.getHours(), s = t.getMinutes();
  let r, u;
  const m = (n || "").toLowerCase().split("-")[0];
  let p = !1;
  try {
    const v = new Intl.DateTimeFormat(n, { month: "long" }).resolvedOptions().locale.toLowerCase().split("-")[0];
    p = !!(a && v !== m);
  } catch {
    p = !!a;
  }
  if (p && a && a.monthsLong)
    r = a.monthsLong[c];
  else
    try {
      r = new Intl.DateTimeFormat(n, { month: "long" }).format(t);
    } catch {
      r = String(c + 1);
    }
  if (p && a && a.monthsShort)
    u = a.monthsShort[c];
  else
    try {
      u = new Intl.DateTimeFormat(n, { month: "short" }).format(t);
    } catch {
      u = String(c + 1);
    }
  const h = {
    yyyy: String(i),
    yy: String(i).slice(-2),
    MMMM: r,
    MMM: u,
    MM: String(c + 1).padStart(2, "0"),
    M: String(c + 1),
    dd: String(d).padStart(2, "0"),
    d: String(d),
    HH: String(o).padStart(2, "0"),
    mm: String(s).padStart(2, "0")
  };
  return e.replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|mm/g, function(f) {
    return h[f] !== void 0 ? h[f] : f;
  });
}
function fe(t, e, n, a) {
  if (!t || !(t instanceof Date) || isNaN(t.getTime())) return "";
  const d = fi(e);
  if (d)
    try {
      const c = new Intl.DateTimeFormat(n, d), i = (n || "").toLowerCase().split("-")[0], o = c.resolvedOptions().locale.toLowerCase().split("-")[0];
      return a && o !== i ? Ke(t, "dd.MM.yyyy", n, a) : c.format(t);
    } catch {
      return Ke(t, "dd.MM.yyyy", n, a);
    }
  return Ke(t, e || "dd.MM.yyyy", n, a);
}
(function() {
  const t = "data-ashlar-date", e = "ashlarDate";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(h) {
    const f = h[e];
    if (f) {
      if (f.isTextElement)
        f._initTextElement();
      else if (f.value) {
        const v = at(f.value);
        v && f._displayFormatted(v);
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
  }, d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function c(h, f, v) {
    I(h.dom, "ashlar-date:change", {
      value: f,
      formatted: h.dom.value,
      date: v
    }), h.dom.dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function i(h, f, v, l) {
    h._setHiddenRaw(f), d.set.call(h._picker, f), h._lastISO = f, l !== void 0 ? (h._isFormatting = !0, h.dom.value = l, h._isFormatting = !1) : v && h._displayFormatted(v), c(h, f, v);
  }
  function o(h) {
    h._setHiddenRaw(""), d.set.call(h._picker, ""), h._isFormatting = !0, h.dom.value = "", h._isFormatting = !1, h._lastISO = "", c(h, "", null);
  }
  const s = /* @__PURE__ */ new Set();
  let r = !1;
  function u() {
    Gt(), !r && (r = !0, document.addEventListener("ashlar-core:locale-change", function() {
      s.forEach(function(h) {
        if (h.isTextElement)
          h._formatTextContent();
        else if (h.value) {
          const f = at(h.value);
          f && h._displayFormatted(f);
        }
      });
    }));
  }
  function m(h) {
    if (h[e]) return h[e];
    h[e] = this, this.dom = h;
    const f = this;
    if (s.add(this), u(), h.tagName !== "INPUT")
      return this.isTextElement = !0, this._initTextElement(), this;
    this.isTextElement = !1;
    const v = h.value, l = h.name, g = h.parentNode;
    if (g) {
      const b = g.querySelectorAll("[data-ashlar-date-dict]");
      for (let E = 0; E < b.length; E++) {
        const w = b[E].getAttribute("data-ashlar-date-dict");
        if (w) {
          const _ = yn(b[E], "data-ashlar-date-dict-key");
          _["months-long"] && (_.monthsLong = _["months-long"].split(",").map((T) => T.trim())), _["months-short"] && (_.monthsShort = _["months-short"].split(",").map((T) => T.trim())), gr(w, _);
        }
      }
    }
    const A = document.createElement("span");
    A.setAttribute("data-ashlar-date-field", ""), h.parentNode.insertBefore(A, h), A.appendChild(h), this._wrapper = A;
    const S = document.createElement("input");
    S.type = "hidden", S.name = l, h.removeAttribute("name"), h.hasAttribute("data-ashlar-fill-as") && S.setAttribute("data-ashlar-fill-as", h.getAttribute("data-ashlar-fill-as")), h.insertAdjacentElement("afterend", S), this._hidden = S;
    const C = document.createElement("input");
    C.type = "date", C.tabIndex = -1, C.setAttribute("tabindex", "-1"), C.setAttribute("aria-hidden", "true"), C.setAttribute("aria-label", h.getAttribute("data-ashlar-date-label") || "Date picker"), C.style.cssText = "position:absolute;opacity:0;width:0;height:0;overflow:hidden;pointer-events:none", S.insertAdjacentElement("afterend", C), this._picker = C, h.type = "text";
    const q = document.createElement("button");
    q.type = "button", q.setAttribute("aria-label", h.getAttribute("data-ashlar-date-label") || "Open date picker"), q.innerHTML = '<svg class="ashlar-icon" aria-hidden="true"><use href="#ashlar-icon-calendar"></use></svg>', C.insertAdjacentElement("afterend", q), this._btn = q, this._lastISO = "", Object.defineProperty(S, "value", {
      get: function() {
        return d.get.call(S);
      },
      set: function(b) {
        if (d.set.call(S, b), b && b !== "") {
          const E = at(b);
          E && i(f, b, E);
        } else b === "" && o(f);
      }
    }), gn(h, d, {
      get: function() {
        return d.get.call(h);
      },
      set: function(b, E) {
        if (f._isFormatting) {
          E(b);
          return;
        }
        if (!b || b === "") {
          E(""), o(f);
          return;
        }
        const w = at(b) || Jt(b);
        if (w) {
          const _ = Ut(w), T = h.getAttribute(t) || "", L = Z(h), k = xt(L), x = fe(w, T, L, k);
          E(x), i(f, _, w, x);
        } else
          E(String(b)), o(f);
      }
    }), this._onPickerChange = function() {
      const b = C.value;
      if (b) {
        const E = at(b);
        E && i(f, b, E);
      } else
        o(f);
    }, C.addEventListener("change", this._onPickerChange), this._onBlur = function() {
      const b = f.dom.value.trim();
      if (b === "") {
        f._lastISO !== "" && o(f);
        return;
      }
      if (f._lastISO) {
        const w = at(f._lastISO);
        if (w) {
          const _ = f.dom.getAttribute(t) || "", T = Z(f.dom), L = xt(T);
          if (b === fe(w, _, T, L)) return;
        }
      }
      const E = Jt(b);
      if (E) {
        const w = Ut(E);
        i(f, w, E);
      } else if (f._lastISO) {
        const w = at(f._lastISO);
        w && f._displayFormatted(w);
      } else
        f.dom.value = "";
    }, h.addEventListener("blur", this._onBlur), this._onBtnClick = function() {
      f._openPicker();
    }, q.addEventListener("click", this._onBtnClick);
    const y = h.form;
    if (y && (this._form = y, this._onFormReset = function() {
      setTimeout(function() {
        const b = f.dom.value;
        if (b) {
          const E = at(b) || Jt(b);
          if (E) {
            const w = Ut(E);
            i(f, w, E);
            return;
          }
        }
        o(f);
      }, 0);
    }, y.addEventListener("reset", this._onFormReset)), v && v !== "") {
      const b = at(v);
      b && i(f, v, b);
    }
    return this;
  }
  m.prototype._initTextElement = function() {
    const h = this.dom;
    let f = h.getAttribute("data-ashlar-value");
    const v = h.getAttribute("data-ashlar-date"), l = h.getAttribute("datetime");
    let g = null;
    l !== null && l !== "" ? g = l : v !== null && v !== "" && v !== "true" && !dn.test(v) && (g = v);
    const A = this._autoValue && f !== null && f === this._mirrorValue;
    A && (g !== null || h.textContent !== this._formattedText) && (f = null);
    let S = null;
    h.tagName === "TIME" && l !== null && l !== "" ? S = l : f !== null && f !== "" ? S = f : g !== null ? S = g : S = h.textContent.trim();
    const C = at(S) || Jt(S);
    if (C && !isNaN(C.getTime())) {
      const q = Ut(C);
      this._rawValue = q, h.tagName !== "TIME" && (!h.hasAttribute("data-ashlar-value") || A) && (this._autoValue = !0, this._mirrorValue = q, h.getAttribute("data-ashlar-value") !== q && h.setAttribute("data-ashlar-value", q)), this._formatTextContent();
    } else
      this._rawValue = null;
  }, m.prototype._formatTextContent = function() {
    if (this._rawValue) {
      const h = at(this._rawValue);
      if (h) {
        let v = this.dom.getAttribute("data-ashlar-date-format");
        if (!v) {
          const S = this.dom.getAttribute("data-ashlar-date");
          S && dn.test(S) && (v = S);
        }
        const l = Z(this.dom), g = xt(l), A = fe(h, v || "medium", l, g);
        this._formattedText = A, this.dom.textContent !== A && (this.dom.textContent = A);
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
  }, m.prototype._setHiddenRaw = function(h) {
    d.set.call(this._hidden, h);
  }, m.prototype._displayFormatted = function(h) {
    const f = this.dom.getAttribute(t) || "", v = Z(this.dom), l = xt(v);
    this._isFormatting = !0, this.dom.value = fe(h, f, v, l), this._isFormatting = !1;
  }, Object.defineProperty(m.prototype, "value", {
    get: function() {
      return this.isTextElement ? this._rawValue || "" : d.get.call(this._hidden);
    },
    set: function(h) {
      if (this.isTextElement) {
        if (!h || h === "") {
          this._rawValue = null, this.dom.removeAttribute("data-ashlar-value"), this.dom.tagName === "TIME" && this.dom.removeAttribute("datetime"), this.dom.textContent = "";
          return;
        }
        const v = at(h) || Jt(h);
        if (!v) return;
        const l = Ut(v);
        this._rawValue = l, this.dom.tagName === "TIME" ? this.dom.setAttribute("datetime", l) : this.dom.setAttribute("data-ashlar-value", l), this._formatTextContent();
        return;
      }
      if (!h || h === "") {
        o(this);
        return;
      }
      const f = at(h);
      f && i(this, h, f);
    }
  }), Object.defineProperty(m.prototype, "date", {
    get: function() {
      const h = this.value;
      return h ? at(h) : null;
    },
    set: function(h) {
      if (!h || !(h instanceof Date) || isNaN(h.getTime())) {
        this.value = "";
        return;
      }
      this.value = Ut(h);
    }
  }), Object.defineProperty(m.prototype, "formatted", {
    get: function() {
      return this.isTextElement ? this.dom.textContent : this.dom.value;
    }
  }), m.prototype.destroy = function() {
    if (!this.dom[e]) return;
    if (s.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), this.isTextElement) {
      delete this.dom[e];
      return;
    }
    this._form && this._onFormReset && this._form.removeEventListener("reset", this._onFormReset), this._picker.removeEventListener("change", this._onPickerChange), this.dom.removeEventListener("blur", this._onBlur), this._btn.removeEventListener("click", this._onBtnClick);
    const h = this.value;
    this._hidden.remove(), this._picker.remove(), this._btn.remove(), this._wrapper && this._wrapper.parentNode && (this._wrapper.parentNode.insertBefore(this.dom, this._wrapper), this._wrapper.remove()), delete this.dom.value, this.dom.name = this._hidden.name, this.dom.type = "date", h && (this.dom.value = h), delete this.dom[e];
  };
  function p(h) {
    const f = h[e];
    !f || !f.isTextElement || h.textContent !== f._formattedText && (f._autoValue && h.removeAttribute("data-ashlar-value"), f._initTextElement());
  }
  z(t, e, m, "ashlar-date", {
    attributes: a,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: n,
    onSubtreeChange: p
  });
})();
(function() {
  const t = "data-ashlar-nav", e = "ashlarNav";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-nav": { effect: i, type: "string", fallback: "active", description: "CSS class name applied to active navigation links" },
    "data-ashlar-nav-exact": { prop: "exact", read: kt, effect: i, type: "boolean", fallback: !1, description: "Match exact URL pathname instead of prefix matching" }
  }, a = J(n);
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
  function d(o) {
    return this.dom = o, X(this, o, a), this.activeClass = o.getAttribute(t) || "active", this.updateHandler = () => this.update(), window.addEventListener("popstate", this.updateHandler), history._ashlarNavCallbacks.push(this.updateHandler), this.observer = null, this.update(), this;
  }
  d.prototype.update = function() {
    if (!this.activeClass || G(this.dom, "ashlar-nav:before-update", { target: this.dom }).defaultPrevented) return;
    const s = Array.from(this.dom.querySelectorAll("a")), r = window.location.pathname, u = c(r), m = [];
    for (const p of s) {
      const h = p.getAttribute("href");
      if (!h || h === "#" || h.startsWith("#") || h.startsWith("javascript:") || h.startsWith("mailto:") || h.startsWith("tel:")) {
        p.classList.remove(this.activeClass), p.removeAttribute("aria-current");
        continue;
      }
      if (p.hostname && p.hostname !== window.location.hostname) {
        p.classList.remove(this.activeClass), p.removeAttribute("aria-current");
        continue;
      }
      const f = c(h), v = f === u, l = !this.exact && f !== "/" && u.startsWith(f + "/");
      v || l ? (p.classList.add(this.activeClass), p.setAttribute("aria-current", "page"), m.push(p)) : (p.classList.remove(this.activeClass), p.removeAttribute("aria-current"));
    }
    I(this.dom, "ashlar-nav:update", { target: this.dom, activeLinks: m });
  }, d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this.observer && this.observer.disconnect(), window.removeEventListener("popstate", this.updateHandler);
    const o = history._ashlarNavCallbacks.indexOf(this.updateHandler);
    o !== -1 && history._ashlarNavCallbacks.splice(o, 1), delete this.dom[e];
  };
  function c(o) {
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
        const u = r.activeClass, m = o.getAttribute(t) || "active";
        if (u !== m) {
          const p = o.querySelectorAll("a");
          for (const h of p)
            u && h.classList.remove(u);
          r.activeClass = m;
        }
      }
      r.update();
    }
  }
  z(t, e, d, "ashlar-nav", {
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
  const d = /* @__PURE__ */ new Set();
  function c(i, o) {
    const s = window.Ashlar && window.Ashlar._attrRegistry, r = s && s.persist || [];
    let u = null;
    for (let f = 0; f < r.length; f++)
      if (r[f].selector === o) {
        u = r[f];
        break;
      }
    if (!u) return;
    const m = u.persist;
    if (d.has(m.attr) || (d.add(m.attr), $t([m.attr], function(f, v) {
      if (!f.hasAttribute("data-ashlar-persist") || m.hashActive && m.hashActive(f)) return;
      const l = e(f, v);
      if (!l || !a()) return;
      const g = f.getAttribute(v);
      try {
        g === null ? localStorage.removeItem(l) : localStorage.setItem(l, g);
      } catch {
      }
    })), m.hashActive && m.hashActive(i)) return;
    const p = e(i, m.attr);
    if (!p || !a()) return;
    const h = localStorage.getItem(p);
    h !== null && i.setAttribute(m.attr, h);
  }
  Ta(c);
})();
function Gn(t, e, n, a) {
  const d = (t || "").toLowerCase().trim();
  if (d) return d;
  if ((e || "").toUpperCase() !== "A") return "";
  const c = n || "";
  if (!c.startsWith("#")) return "";
  const i = c.slice(1);
  if (!i) return "";
  const o = i.split("&"), s = (a || "").toLowerCase().trim();
  if (s)
    for (const m of o) {
      const p = m.indexOf(":");
      if (p > 0 && m.slice(0, p).toLowerCase().trim() === s)
        return m.slice(p + 1).toLowerCase().trim();
    }
  const r = o[o.length - 1] || "", u = r.indexOf(":");
  return (u > 0 ? r.slice(u + 1) : r).toLowerCase().trim();
}
function $n(t, e) {
  if (!Array.isArray(t) || t.length === 0)
    return { hashEnabled: !1, warning: null };
  const n = t.filter(
    (c) => (c.tagName || "").toUpperCase() === "A" && (c.href || "").startsWith("#")
  ), a = n.length > 0 && n.length === t.length, d = (e || "").toLowerCase().trim();
  return n.length > 0 && n.length !== t.length ? { hashEnabled: !1, warning: "mixed" } : a && !d ? { hashEnabled: !1, warning: "missing-namespace" } : {
    hashEnabled: a && !!d,
    warning: null
  };
}
function Qn(t, e, n) {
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
  const d = {
    "data-ashlar-tabs": { type: "marker", description: "Mounts ashlarTabs component instance on tabs container" },
    "data-ashlar-tabs-active": { effect: n, type: "string", description: "Active tab key identifier" },
    "data-ashlar-tabs-default": { type: "string", description: "Default fallback tab key when none selected" },
    "data-ashlar-tabs-focus": { prop: "autoFocus", read: kt, type: "boolean", fallback: !0, description: "Whether to shift focus to newly activated tab panel" },
    "data-ashlar-tabs-key": { prop: "nsKey", read: a, type: "string", description: "Hash namespace key for URL hash synchronization" },
    "data-ashlar-tab": { type: "string", description: "Tab trigger key identifier" },
    "data-ashlar-panel": { type: "string", description: "Tab content panel key identifier matching corresponding tab" },
    "data-ashlar-active": { type: "marker", description: "Runtime marker applied to the currently active tab trigger" }
  }, c = J(d);
  function i(s) {
    return this.dom = s, X(this, s, c), this.activeKey = null, o.call(this), this;
  }
  function o() {
    this.tabs = Array.from(this.dom.querySelectorAll("[data-ashlar-tab]")), this.panels = Array.from(this.dom.querySelectorAll("[data-ashlar-panel]"));
    const s = this.tabs.map((m) => ({
      tagName: m.tagName,
      href: m.getAttribute("href")
    })), r = $n(s, this.nsKey);
    this.hashEnabled = r.hashEnabled, r.warning === "mixed" ? j('[ashlar-tabs] Mixed <a href="#…"> and <button> triggers in one group — using persist mode. Pick one: anchors for URL hash, buttons for localStorage persist.', this.dom) : r.warning === "missing-namespace" && j("[ashlar-tabs] Anchor triggers need a hash namespace — add id or data-ashlar-tabs-key to the wrapper. Falling back to non-hash mode.", this.dom), this.mapTabs = {}, this.mapPanels = {};
    for (const m of this.tabs) {
      const p = Gn(m.getAttribute("data-ashlar-tab"), m.tagName, m.getAttribute("href"), this.nsKey);
      p ? this.mapTabs[p] = m : j('[ashlar-tabs] Trigger has no resolvable key — needs `data-ashlar-tab="key"` or `<a href="#…">`.', m);
    }
    for (const m of this.panels) {
      const p = (m.getAttribute("data-ashlar-panel") || "").toLowerCase().trim();
      p && (this.mapPanels[p] = m);
    }
    this.defaultKey = (this.dom.getAttribute("data-ashlar-tabs-default") || "").toLowerCase().trim() || Object.keys(this.mapTabs)[0] || "";
    const u = this;
    this._clickHandlers = [];
    for (const m of this.tabs) {
      if (m[e + "Trigger"]) continue;
      const p = function(h) {
        const f = m.tagName === "A";
        if (!f && (h.ctrlKey || h.metaKey || h.button === 1)) return;
        const v = Gn(m.getAttribute("data-ashlar-tab"), m.tagName, m.getAttribute("href"), u.nsKey);
        v && (f && !En(h) || (u.hashEnabled ? lt(u.nsKey) === v ? u.dom.setAttribute("data-ashlar-tabs-active", v) : ft(u.nsKey, v) : u.dom.setAttribute("data-ashlar-tabs-active", v)));
      };
      m.addEventListener("click", p), m[e + "Trigger"] = p, u._clickHandlers.push({ el: m, handler: p });
    }
    if (this._onRequestSelect = function(m) {
      const p = m.detail && (m.detail.key || m.detail.tab);
      p && u.select(p);
    }, this.dom.addEventListener("ashlar-tabs:request-select", this._onRequestSelect), this._hashHandler = function() {
      if (!u.hashEnabled) return;
      const m = lt(u.nsKey);
      u.dom.setAttribute("data-ashlar-tabs-active", m !== null ? m : u.defaultKey);
    }, this.hashEnabled)
      window.addEventListener("hashchange", this._hashHandler), this._hashHandler();
    else {
      const m = Qn(this.dom.getAttribute("data-ashlar-tabs-active"), Object.keys(this.mapPanels), this.defaultKey);
      this.dom.setAttribute("data-ashlar-tabs-active", m);
    }
  }
  i.prototype.select = function(s) {
    const r = (s + "").toLowerCase().trim();
    r && (this.hashEnabled ? lt(this.nsKey) === r ? this.dom.setAttribute("data-ashlar-tabs-active", r) : ft(this.nsKey, r) : this.dom.setAttribute("data-ashlar-tabs-active", r));
  }, i.prototype._applyActive = function(s) {
    var u;
    if (s = Qn(s, Object.keys(this.mapPanels), this.defaultKey), s === this.activeKey) return;
    const r = this.activeKey;
    if (r !== null && G(this.dom, "ashlar-tabs:before-change", {
      key: s,
      previousKey: r,
      tab: this.mapTabs[s],
      panel: this.mapPanels[s],
      target: this.dom
    }).defaultPrevented) {
      r in this.mapPanels && (this.dom.setAttribute("data-ashlar-tabs-active", r), this.hashEnabled && lt(this.nsKey) !== r && ft(this.nsKey, r));
      return;
    }
    this.activeKey = s;
    for (const m in this.mapTabs) {
      const p = this.mapTabs[m];
      m === s ? (p.hasAttribute("data-ashlar-active") || p.setAttribute("data-ashlar-active", ""), p.getAttribute("aria-selected") !== "true" && p.setAttribute("aria-selected", "true")) : (p.hasAttribute("data-ashlar-active") && p.removeAttribute("data-ashlar-active"), p.getAttribute("aria-selected") !== "false" && p.setAttribute("aria-selected", "false"));
    }
    for (const m in this.mapPanels) {
      const p = this.mapPanels[m], h = m === s;
      p.hidden !== !h && (p.hidden = !h), p.classList.contains("hidden") !== !h && p.classList.toggle("hidden", !h);
      const f = h ? "false" : "true";
      p.getAttribute("aria-hidden") !== f && p.setAttribute("aria-hidden", f);
    }
    if (this.autoFocus) {
      const m = (u = this.mapPanels[s]) == null ? void 0 : u.querySelector('input,button,select,textarea,[tabindex]:not([tabindex="-1"])');
      m && setTimeout(() => m.focus({ preventScroll: !0 }), 0);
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
  }, z(t, e, i, "ashlar-tabs", {
    attributes: d,
    persist: {
      attr: "data-ashlar-tabs-active",
      hashActive: function(s) {
        const r = Array.from(s.querySelectorAll("[data-ashlar-tab]")).map(function(m) {
          return { tagName: m.tagName, href: m.getAttribute("href") };
        }), u = (s.getAttribute("data-ashlar-tabs-key") || s.id || "").toLowerCase().trim();
        return $n(r, u).hashEnabled;
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-toggle", e = "ashlarToggle", n = "data-ashlar-toggle-for", a = "data-ashlar-toggle-action";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
    "data-ashlar-toggle": { effect: p, type: "enum", values: ["open", "close"], fallback: "close", description: "Visibility state of toggleable element" },
    "data-ashlar-toggle-for": { type: "string", description: "Target element ID to toggle on trigger click" },
    "data-ashlar-toggle-action": { type: "enum", values: ["open", "close", "toggle"], fallback: "toggle", description: "Action performed on target element when trigger is clicked" }
  }, c = /* @__PURE__ */ new Set();
  let i = null;
  function o(h, f) {
    return f === "open" ? "open" : f === "close" || h === "open" ? "close" : "open";
  }
  function s() {
    i || (i = function(h) {
      if (Dt(h)) return;
      const f = h.target.closest("[" + n + "]");
      if (!f || fn(f)) return;
      const v = f.getAttribute(n);
      if (!v) return;
      const l = document.getElementById(v);
      if (!l || !l[e]) return;
      h.preventDefault();
      const g = f.getAttribute(a) || "toggle", A = l.getAttribute(t);
      l.setAttribute(t, o(A, g));
    }, document.addEventListener("click", i));
  }
  function r() {
    c.size > 0 || !i || (document.removeEventListener("click", i), i = null);
  }
  function u(h, f) {
    if (!h || !h.id) return;
    const v = document.querySelectorAll(
      "[" + n + '="' + h.id + '"]'
    );
    for (let l = 0; l < v.length; l++)
      v[l].setAttribute("aria-expanded", f ? "true" : "false");
  }
  function m(h) {
    this.dom = h;
    const f = this;
    return this._onRequestOpen = function() {
      f.open();
    }, this._onRequestClose = function() {
      f.close();
    }, this._onRequestToggle = function() {
      f.toggle();
    }, this.dom.addEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), this.isOpen = h.getAttribute(t) === "open", this.isOpen && h.classList.add("open"), u(h, this.isOpen), c.add(this), s(), this;
  }
  m.prototype.open = function() {
    this.dom.setAttribute(t, "open");
  }, m.prototype.close = function() {
    this.dom.setAttribute(t, "close");
  }, m.prototype.toggle = function() {
    const h = this.dom.getAttribute(t);
    this.dom.setAttribute(t, o(h, "toggle"));
  }, m.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-toggle:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-toggle:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-toggle:request-toggle", this._onRequestToggle), c.delete(this), delete this.dom[e], r());
  };
  function p(h) {
    const f = h[e];
    if (!f) return;
    const l = h.getAttribute(t) === "open";
    if (l !== f.isOpen)
      if (l) {
        if (G(h, "ashlar-toggle:before-open", { target: h }).defaultPrevented) {
          h.setAttribute(t, "close");
          return;
        }
        f.isOpen = !0, h.classList.add("open"), u(h, !0), I(h, "ashlar-toggle:open", { target: h });
      } else {
        if (G(h, "ashlar-toggle:before-close", { target: h }).defaultPrevented) {
          h.setAttribute(t, "open");
          return;
        }
        f.isOpen = !1, h.classList.remove("open"), u(h, !1), I(h, "ashlar-toggle:close", { target: h });
      }
  }
  z(t, e, m, "ashlar-toggle", {
    attributes: d,
    persist: { attr: t, hashActive: null }
  });
})();
(function() {
  const t = "data-ashlar-accordion", e = "ashlarAccordion";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-accordion": { type: "marker", description: "Identifies container as an accordion that coordinates single-panel expansion" }
  };
  function a(d) {
    return this.dom = d, this._onToggleOpen = function(c) {
      if (!c.detail || !c.detail.target || c.detail.target.closest("[data-ashlar-accordion]") !== d) return;
      const i = d.querySelectorAll("[data-ashlar-toggle]");
      for (const o of i)
        o !== c.detail.target && o.closest("[data-ashlar-accordion]") === d && o.getAttribute("data-ashlar-toggle") === "open" && o.setAttribute("data-ashlar-toggle", "close");
      I(d, "ashlar-accordion:change", { target: c.detail.target });
    }, d.addEventListener("ashlar-toggle:open", this._onToggleOpen), this;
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
  }, d = J(a);
  function c(i) {
    this.dom = i, X(this, i, d), this.toggleEl = i.querySelector("[data-ashlar-toggle]"), this._boundDocClick = null, this._docClickTimeout = null, this._boundScrollReposition = null, this._boundResizeClose = null, this.toggleEl && (this.toggleEl.setAttribute("data-ashlar-dropdown-menu", ""), this.toggleEl.setAttribute("role", "menu"), this.toggleEl.setAttribute("popover", "manual"), this._initMenuAria()), this.triggerBtn = i.querySelector("[data-ashlar-toggle-for]"), this.triggerBtn && (this.triggerBtn.setAttribute("aria-haspopup", "menu"), this.triggerBtn.setAttribute("aria-expanded", "false"));
    const o = this;
    return this._onRequestOpen = function() {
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
      if (s.key === "Escape") {
        r && (s.preventDefault(), s.stopPropagation(), o.toggleEl.setAttribute("data-ashlar-toggle", "close"), o.triggerBtn && o.triggerBtn.focus());
        return;
      }
      if (s.key === "Tab") {
        r && (o.triggerBtn && o.triggerBtn.focus(), o.toggleEl.setAttribute("data-ashlar-toggle", "close"));
        return;
      }
      const u = o._getMenuItems();
      if (u.length === 0) return;
      if (!r && (s.key === "ArrowDown" || s.key === "ArrowUp")) {
        s.preventDefault(), o.toggleEl.setAttribute("data-ashlar-toggle", "open"), setTimeout(function() {
          const p = o._getMenuItems();
          p.length > 0 && o._focusItem(p, s.key === "ArrowDown" ? 0 : p.length - 1);
        }, 0);
        return;
      }
      if (!r) return;
      const m = u.indexOf(document.activeElement);
      if (s.key === "ArrowDown") {
        s.preventDefault();
        const p = m < u.length - 1 ? m + 1 : 0;
        o._focusItem(u, p);
      } else if (s.key === "ArrowUp") {
        s.preventDefault();
        const p = m > 0 ? m - 1 : u.length - 1;
        o._focusItem(u, p);
      } else s.key === "Home" ? (s.preventDefault(), o._focusItem(u, 0)) : s.key === "End" && (s.preventDefault(), o._focusItem(u, u.length - 1));
    }, this.dom.addEventListener("ashlar-dropdown:request-open", this._onRequestOpen), this.dom.addEventListener("ashlar-dropdown:request-close", this._onRequestClose), this.dom.addEventListener("ashlar-dropdown:request-toggle", this._onRequestToggle), this.dom.addEventListener("keydown", this._onKeydown), this._onToggleOpen = function(s) {
      !s.detail || s.detail.target !== o.toggleEl || (o.triggerBtn && o.triggerBtn.setAttribute("aria-expanded", "true"), typeof o.toggleEl.showPopover == "function" && o.toggleEl.showPopover(), o._initMenuAria(), o._reposition(), o._addOutsideClickListener(), o._addScrollRepositionListener(), o._addResizeCloseListener(), I(i, "ashlar-dropdown:open", { target: s.detail.target }));
    }, this._onToggleClose = function(s) {
      !s.detail || s.detail.target !== o.toggleEl || (o.triggerBtn && o.triggerBtn.setAttribute("aria-expanded", "false"), o._removeOutsideClickListener(), o._removeScrollRepositionListener(), o._removeResizeCloseListener(), o.toggleEl.style.top = "", o.toggleEl.style.left = "", o.toggleEl.removeAttribute("data-ashlar-dropdown-placement"), typeof o.toggleEl.hidePopover == "function" && o.toggleEl.matches(":popover-open") && o.toggleEl.hidePopover(), I(i, "ashlar-dropdown:close", { target: s.detail.target }));
    }, this.toggleEl && (this.toggleEl.addEventListener("ashlar-toggle:open", this._onToggleOpen), this.toggleEl.addEventListener("ashlar-toggle:close", this._onToggleClose)), this;
  }
  c.prototype._initMenuAria = function() {
    if (!this.toggleEl) return;
    const i = this.toggleEl.querySelectorAll("li");
    for (const s of i)
      s.setAttribute("role", "none");
    const o = this._getMenuItems();
    for (let s = 0; s < o.length; s++)
      o[s].setAttribute("role", "menuitem"), o[s].setAttribute("tabindex", s === 0 ? "0" : "-1");
  }, c.prototype._getMenuItems = function() {
    return this.toggleEl ? Array.from(this.toggleEl.querySelectorAll('a[href], button:not([disabled]), [role="menuitem"]:not([disabled])')) : [];
  }, c.prototype._focusItem = function(i, o) {
    for (let s = 0; s < i.length; s++)
      i[s].setAttribute("tabindex", s === o ? "0" : "-1");
    i[o] && i[o].focus();
  }, c.prototype._reposition = function() {
    if (!this.triggerBtn || !this.toggleEl || !document.contains(this.toggleEl)) return;
    const i = this.triggerBtn.getBoundingClientRect(), o = an(this.toggleEl), s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--size-xs")) * 16 || 4, r = this.position || n, u = Ce(i, o, r, s), m = u.top + "px", p = u.left + "px";
    this.toggleEl.style.top !== m && (this.toggleEl.style.top = m), this.toggleEl.style.left !== p && (this.toggleEl.style.left = p), this.toggleEl.getAttribute("data-ashlar-dropdown-placement") !== u.placement && this.toggleEl.setAttribute("data-ashlar-dropdown-placement", u.placement);
  }, c.prototype._addOutsideClickListener = function() {
    if (this._boundDocClick) return;
    const i = this;
    this._boundDocClick = function(o) {
      i.dom.contains(o.target) || i.toggleEl && i.toggleEl.contains(o.target) || i.toggleEl && i.toggleEl.getAttribute("data-ashlar-toggle") === "open" && i.toggleEl.setAttribute("data-ashlar-toggle", "close");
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
  const d = {
    "data-ashlar-popover": { type: "enum", values: ["open", "close"], fallback: "close", effect: m, description: "Control state of the popover" },
    "data-ashlar-popover-for": { type: "string", description: "Target element ID that this trigger controls" },
    "data-ashlar-popover-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "bottom", description: "Preferred positioning anchor" },
    "data-ashlar-popover-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  }, c = [];
  let i = null;
  function o() {
    i || (i = function(p) {
      if (p.key !== "Escape" || c.length === 0) return;
      c[c.length - 1].close();
    }, document.addEventListener("keydown", i));
  }
  function s() {
    c.length > 0 || i && (document.removeEventListener("keydown", i), i = null);
  }
  function r(p) {
    this.dom = p, this.isOpen = p.getAttribute(t) === "open", this.trigger = null, this._previousFocus = null, this._boundDocClick = null, this._docClickTimeout = null, this._boundReposition = null;
    const h = this;
    return this._onRequestOpen = function(f) {
      const v = f.detail && f.detail.trigger ? f.detail.trigger : null;
      h.open(v);
    }, this._onRequestClose = function() {
      h.close();
    }, this._onRequestToggle = function(f) {
      const v = f.detail && f.detail.trigger ? f.detail.trigger : null;
      h.toggle(v);
    }, this._onNativeToggle = function(f) {
      f.newState === "closed" && h.isOpen && (h._applyClose(), h.dom.setAttribute(t, "closed"));
    }, p.addEventListener("ashlar-popover:request-open", this._onRequestOpen), p.addEventListener("ashlar-popover:request-close", this._onRequestClose), p.addEventListener("ashlar-popover:request-toggle", this._onRequestToggle), p.addEventListener("toggle", this._onNativeToggle), p.hasAttribute("tabindex") || p.setAttribute("tabindex", "-1"), p.hasAttribute("role") || p.setAttribute("role", "dialog"), p.hasAttribute("popover") || p.setAttribute("popover", "manual"), this.isOpen && this._applyOpen(null), this;
  }
  r.prototype.open = function(p) {
    this.isOpen || (this.trigger = p || null, this.dom.setAttribute(t, "open"));
  }, r.prototype.close = function() {
    this.isOpen && this.dom.setAttribute(t, "closed");
  }, r.prototype.toggle = function(p) {
    this.isOpen ? this.close() : this.open(p);
  }, r.prototype._applyOpen = function(p) {
    this.isOpen = !0, p && (this.trigger = p), this._previousFocus = document.activeElement, typeof this.dom.showPopover == "function" && this.dom.showPopover();
    const h = an(this.dom);
    if (this.trigger) {
      const g = this.trigger.getBoundingClientRect(), A = this.dom.getAttribute(a) || "bottom", S = Ce(g, h, A, 8);
      this.dom.style.top = S.top + "px", this.dom.style.left = S.left + "px", this.dom.setAttribute("data-ashlar-popover-placement", S.placement), this.trigger.setAttribute("aria-expanded", "true");
    }
    const f = this.dom.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'), v = Array.prototype.find.call(f, ee);
    v ? v.focus() : this.dom.focus();
    const l = this;
    this._boundDocClick = function(g) {
      l.dom.contains(g.target) || l.trigger && l.trigger.contains(g.target) || l.close();
    }, l._docClickTimeout = setTimeout(function() {
      l._docClickTimeout = null, document.addEventListener("click", l._boundDocClick);
    }, 0), this._repositionRaf = null, this._performReposition = function() {
      if (!l.trigger || !document.contains(l.dom)) return;
      const g = l.trigger.getBoundingClientRect(), A = an(l.dom), S = l.dom.getAttribute(a) || "bottom", C = Ce(g, A, S, 8), q = C.top + "px", y = C.left + "px";
      l.dom.style.top !== q && (l.dom.style.top = q), l.dom.style.left !== y && (l.dom.style.left = y), l.dom.getAttribute("data-ashlar-popover-placement") !== C.placement && l.dom.setAttribute("data-ashlar-popover-placement", C.placement);
    }, this._boundReposition = function() {
      l._repositionRaf || (l._repositionRaf = requestAnimationFrame(function() {
        l._repositionRaf = null, l._performReposition();
      }));
    }, window.addEventListener("scroll", this._boundReposition, { passive: !0, capture: !0 }), window.addEventListener("resize", this._boundReposition), c.push(this), o(), I(this.dom, "ashlar-popover:open", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    });
  }, r.prototype._applyClose = function() {
    this.isOpen = !1, this._repositionRaf && (cancelAnimationFrame(this._repositionRaf), this._repositionRaf = null), this._docClickTimeout && (clearTimeout(this._docClickTimeout), this._docClickTimeout = null), this._boundDocClick && (document.removeEventListener("click", this._boundDocClick), this._boundDocClick = null), this._boundReposition && (window.removeEventListener("scroll", this._boundReposition, { capture: !0 }), window.removeEventListener("resize", this._boundReposition), this._boundReposition = null), this.dom.style.top = "", this.dom.style.left = "", this.dom.removeAttribute("data-ashlar-popover-placement"), this.trigger && this.trigger.setAttribute("aria-expanded", "false"), typeof this.dom.hidePopover == "function" && this.dom.matches(":popover-open") && this.dom.hidePopover();
    const p = c.indexOf(this);
    p !== -1 && c.splice(p, 1), s(), this._previousFocus && this.trigger && this._previousFocus === this.trigger ? this.trigger.focus() : this.trigger && document.activeElement === document.body && this.trigger.focus(), this._previousFocus = null, I(this.dom, "ashlar-popover:close", {
      popoverId: this.dom.id,
      target: this.dom,
      trigger: this.trigger
    }), this.trigger = null;
  }, r.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-popover:request-open", this._onRequestOpen), this.dom.removeEventListener("ashlar-popover:request-close", this._onRequestClose), this.dom.removeEventListener("ashlar-popover:request-toggle", this._onRequestToggle), this.dom.removeEventListener("toggle", this._onNativeToggle), this.isOpen && this._applyClose(), delete this.dom[e]);
  };
  function u(p) {
    this.dom = p;
    const h = p.getAttribute(n);
    return p.setAttribute("aria-haspopup", "dialog"), p.setAttribute("aria-expanded", "false"), p.setAttribute("aria-controls", h), this._onClick = function(f) {
      if (f.ctrlKey || f.metaKey || f.button === 1) return;
      f.preventDefault();
      const v = document.getElementById(h);
      if (!v) return;
      v[e] && (v[e].trigger = p);
      const l = v.getAttribute(t);
      v.setAttribute(t, l === "open" ? "closed" : "open");
    }, p.addEventListener("click", this._onClick), this;
  }
  u.prototype.destroy = function() {
    this.dom.removeEventListener("click", this._onClick), delete this.dom[e + "Trigger"];
  };
  function m(p) {
    const h = p[e];
    if (!h) return;
    const v = p.getAttribute(t) === "open";
    if (v !== h.isOpen)
      if (v) {
        if (G(p, "ashlar-popover:before-open", {
          popoverId: p.id,
          target: p,
          trigger: h.trigger
        }).defaultPrevented) {
          p.setAttribute(t, "closed");
          return;
        }
        h._applyOpen(h.trigger);
      } else {
        if (G(p, "ashlar-popover:before-close", {
          popoverId: p.id,
          target: p,
          trigger: h.trigger
        }).defaultPrevented) {
          p.setAttribute(t, "open");
          return;
        }
        h._applyClose();
      }
  }
  z(t, e, r, "ashlar-popover", {
    attributes: d
  }), z(n, e + "Trigger", u, "ashlar-popover-trigger");
})();
(function() {
  const t = "data-ashlar-tooltip-enhance", e = "data-ashlar-tooltip", n = "data-ashlar-tooltip-position", a = "ashlarTooltipEnhance", d = "ashlar-tooltip-portal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[a] !== void 0) return;
  const c = {
    "data-ashlar-tooltip-enhance": { type: "marker", description: "Activates enhanced tooltip behavior on element or container" },
    "data-ashlar-tooltip-enhanced": { type: "marker", description: "Runtime marker applied to enhanced tooltip trigger" },
    "data-ashlar-tooltip": { type: "string", description: "Tooltip text content to display" },
    "data-ashlar-tooltip-position": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], fallback: "top", description: "Preferred positioning anchor" },
    "data-ashlar-tooltip-placement": { type: "enum", values: ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end", "left", "left-start", "left-end", "right", "right-start", "right-end"], description: "Active calculated placement applied at runtime" }
  };
  let i = 0, o = null, s = null, r = null, u = null, m = null, p = null;
  function h() {
    return o && o.parentNode || (o = document.getElementById(d), o || (o = document.createElement("div"), o.id = d, document.body.appendChild(o)), o.hasAttribute("popover") || o.setAttribute("popover", "manual")), o;
  }
  function f() {
    p || (p = function(S) {
      S.key === "Escape" && g();
    }, document.addEventListener("keydown", p));
  }
  function v() {
    p && (document.removeEventListener("keydown", p), p = null);
  }
  function l(S) {
    if (r === S) return;
    g();
    const C = S.getAttribute(e) || S.getAttribute("title");
    if (!C) return;
    h(), typeof o.showPopover == "function" && o.showPopover(), S.hasAttribute("title") && (u = S.getAttribute("title"), S.removeAttribute("title"));
    const q = S.getAttribute("aria-describedby");
    q ? m = q : m = null;
    const y = document.createElement("div");
    y.className = "ashlar-tooltip", y.textContent = C, S[a + "Uid"] || (i += 1, S[a + "Uid"] = "ashlar-tooltip-" + i), y.id = S[a + "Uid"], o.appendChild(y);
    const b = y.offsetWidth, E = y.offsetHeight, w = S.getBoundingClientRect(), _ = S.getAttribute(n) || "top", T = Ce(w, { width: b, height: E }, _, 6);
    y.style.top = T.top + "px", y.style.left = T.left + "px", y.setAttribute("data-ashlar-tooltip-placement", T.placement), m ? S.setAttribute("aria-describedby", m + " " + y.id) : S.setAttribute("aria-describedby", y.id), s = y, r = S, f();
  }
  function g() {
    if (!s) {
      v();
      return;
    }
    r && (m !== null ? r.setAttribute("aria-describedby", m) : r.removeAttribute("aria-describedby"), m = null, u !== null && r.setAttribute("title", u)), u = null, s.parentNode && s.parentNode.removeChild(s), s = null, r = null, o && typeof o.hidePopover == "function" && o.matches(":popover-open") && o.hidePopover(), v();
  }
  function A(S) {
    return this.dom = S, S.hasAttribute("data-ashlar-tooltip-enhanced") || (S.setAttribute("data-ashlar-tooltip-enhanced", ""), this._addedEnhancedAttr = !0), this._onEnter = function() {
      l(S);
    }, this._onLeave = function() {
      r === S && !S.contains(document.activeElement) && g();
    }, this._onFocus = function() {
      l(S);
    }, this._onBlur = function() {
      r === S && !S.matches(":hover") && g();
    }, S.addEventListener("mouseenter", this._onEnter), S.addEventListener("mouseleave", this._onLeave), S.addEventListener("focus", this._onFocus, !0), S.addEventListener("blur", this._onBlur, !0), this;
  }
  A.prototype.destroy = function() {
    const S = this.dom;
    S.removeEventListener("mouseenter", this._onEnter), S.removeEventListener("mouseleave", this._onLeave), S.removeEventListener("focus", this._onFocus, !0), S.removeEventListener("blur", this._onBlur, !0), r === S && g(), this._addedEnhancedAttr && S.removeAttribute("data-ashlar-tooltip-enhanced"), delete S[a], delete S[a + "Uid"];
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
  }, d = J(a);
  function c(l) {
    if (!(!l || !(l instanceof HTMLElement)) && (l.hasAttribute("popover") || l.setAttribute("popover", "manual"), typeof l.showPopover == "function")) {
      if (l.matches(":popover-open"))
        try {
          l.hidePopover();
        } catch {
        }
      try {
        l.showPopover();
      } catch {
      }
    }
  }
  function i(l) {
    if (!l || !(l instanceof HTMLElement)) return;
    if (l.querySelectorAll("[data-ashlar-toast-item]").length === 0 && typeof l.hidePopover == "function" && l.matches(":popover-open"))
      try {
        l.hidePopover();
      } catch {
      }
  }
  function o(l) {
    this.dom = l, X(this, l, d);
    const g = Array.from(l.querySelectorAll("[data-ashlar-toast-item]"));
    for (; g.length > this.max; ) l.removeChild(g.shift());
    for (const A of g) h(A, this);
    return g.length > 0 && c(l), this;
  }
  o.prototype.enqueue = function(l) {
    if (!l) return;
    const g = s(l, this.dom);
    if (!g) return;
    const A = Number.isFinite(l.timeout) ? l.timeout : this.timeoutDefault;
    u(this, g), A > 0 && (g._timer = setTimeout(() => m(g), A));
  }, o.prototype.clear = function() {
    for (const l of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
      m(l);
  }, o.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const l of Array.from(this.dom.querySelectorAll("[data-ashlar-toast-item]")))
        m(l);
      i(this.dom), delete this.dom[e];
    }
  };
  function s(l, g) {
    const A = ((l.type || "") + "").trim().toLowerCase(), S = rt(g, n, "ashlar-toast");
    if (!S)
      return j('[ashlar-toast] Template "' + n + '" not found'), null;
    it(S, {
      type: A,
      title: l.title,
      message: typeof l.message == "string" ? l.message : void 0
    });
    const C = S.firstElementChild;
    if (!C) return null;
    C.hasAttribute("data-ashlar-toast-item") || C.setAttribute("data-ashlar-toast-item", ""), C.classList.add("ashlar-enter");
    const q = C.querySelector('[data-ashlar-field="message"]');
    q && r(q, l);
    const y = C.querySelector("[data-ashlar-toast-close]");
    return y && y.addEventListener("click", function() {
      m(C);
    }), C;
  }
  function r(l, g) {
    if (Array.isArray(g.message)) {
      const A = document.createElement("ul");
      for (const S of g.message) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      l.appendChild(A);
    }
    if (g.data && g.data.errors) {
      const A = document.createElement("ul");
      for (const S of Object.values(g.data.errors).flat()) {
        const C = document.createElement("li");
        C.textContent = S, A.appendChild(C);
      }
      l.appendChild(A);
    }
  }
  function u(l, g) {
    const A = Array.from(l.dom.querySelectorAll("[data-ashlar-toast-item]"));
    for (; A.length >= l.max && A.length > 0; ) l.dom.removeChild(A.shift());
    l.dom.appendChild(g), c(l.dom), requestAnimationFrame(() => g.classList.remove("ashlar-enter"));
  }
  function m(l) {
    if (!l || !l.parentNode) return;
    const g = l.parentNode;
    clearTimeout(l._timer), l.classList.remove("ashlar-enter"), l.classList.add("ashlar-out"), setTimeout(() => {
      l.parentNode && (l.parentNode.removeChild(l), i(g));
    }, 200);
  }
  function p(l) {
    let g = l && l.container;
    return typeof g == "string" && (g = document.querySelector(g)), g instanceof HTMLElement || (g = document.querySelector("[" + t + "]") || document.getElementById("ashlar-toast-container")), g || null;
  }
  function h(l, g) {
    if (l._ashlarToastHydrated) return;
    l._ashlarToastHydrated = !0;
    const A = l.querySelector("[data-ashlar-toast-close]");
    A && A.addEventListener("click", function() {
      m(l);
    });
    const S = +(l.getAttribute("data-ashlar-toast-timeout") ?? g.timeoutDefault);
    S > 0 && (l._timer = setTimeout(function() {
      m(l);
    }, S));
  }
  function f(l) {
    const g = l.detail || {}, A = p(g);
    if (!A) {
      j("[ashlar-toast] No toast container found");
      return;
    }
    (A[e] || (A[e] = new o(A))).enqueue(g);
  }
  function v(l) {
    const g = l && l.detail || {};
    if (g.container) {
      const A = p(g);
      A && (A[e] || (A[e] = new o(A))).clear();
    } else {
      const A = document.querySelectorAll("[" + t + "]");
      for (const S of Array.from(A))
        (S[e] || (S[e] = new o(S))).clear();
    }
  }
  mt(function() {
    window.addEventListener("ashlar-toast:enqueue", f), window.addEventListener("ashlar-toast:clear", v), window.addEventListener("ashlar-modal:open", function() {
      const l = document.querySelectorAll("[" + t + "], #ashlar-toast-container");
      for (const g of Array.from(l))
        g.querySelectorAll("[data-ashlar-toast-item]").length > 0 && c(g);
    });
  }, "ashlar-toast"), z(t, e, o, "ashlar-toast", {
    attributes: a
  });
})();
function pi(t) {
  if (!t) return null;
  const e = String(t).split(",").map((n) => n.trim().toLowerCase()).filter(Boolean).map((n) => n.startsWith(".") ? n.slice(1) : n);
  return e.length ? e : null;
}
function sa(t) {
  return !t || typeof t != "string" || !t.includes(".") ? "" : t.split(".").pop().toLowerCase();
}
function mi(t, e) {
  if (!e || e.length === 0) return !0;
  if (!t) return !1;
  const n = sa(t.name), a = String(t.type || "").toLowerCase();
  return e.some((d) => {
    if (d.includes("/")) {
      if (d.endsWith("/*")) {
        const c = d.slice(0, -1);
        return a.startsWith(c);
      }
      return a === d;
    }
    return n === d;
  });
}
function gi(t, e = "en", n = {}) {
  if (typeof t != "number" || isNaN(t) || t === 0)
    return "0 " + (n["unit-b"] || "B");
  const a = 1024, d = [
    n["unit-b"] || "B",
    n["unit-kb"] || "KB",
    n["unit-mb"] || "MB",
    n["unit-gb"] || "GB"
  ], c = Math.floor(Math.log(t) / Math.log(a)), i = Math.min(c, d.length - 1), o = t / Math.pow(a, i);
  return new Intl.NumberFormat(e, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0
  }).format(o) + " " + d[i];
}
(function() {
  const t = "data-ashlar-upload", e = "ashlarUpload", n = "file", a = "file_ids[]";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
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
  }, c = J(d);
  function i(r, u, m) {
    return gi(r, u, m);
  }
  function o() {
    const r = document.querySelector('meta[name="csrf-token"]');
    return r ? r.getAttribute("content") : "";
  }
  function s(r) {
    this.dom = r, X(this, r, c), this.dict = yn(r, "data-ashlar-upload-dict"), this.locale = Z(r), this.zone = r.querySelector("[data-ashlar-upload-zone]") || r, this.list = r.querySelector("[data-ashlar-upload-list]"), this.input = r.querySelector('input[type="file"]'), this.input || j('[ashlar-upload] Missing <input type="file"> in container:', r);
    const u = r.getAttribute("data-ashlar-upload-accept") || (this.input ? this.input.getAttribute("accept") : "");
    return this.allowedExts = pi(u), this.uploadedFiles = /* @__PURE__ */ new Map(), this.fileIdCounter = 0, this._dragDepth = 0, this._hydrate(), this._bindEvents(), this;
  }
  s.prototype._hydrate = function() {
    const r = this;
    if (!this.list) return;
    const u = this.list.querySelectorAll("[data-ashlar-upload-item]");
    for (let p = 0; p < u.length; p++) {
      const h = u[p], f = h.getAttribute("data-ashlar-upload-id"), v = "file-" + ++r.fileIdCounter;
      h.setAttribute("data-ashlar-upload-local-id", v);
      const l = h.querySelector('[data-ashlar-field="name"]'), g = h.querySelector('[data-ashlar-field="sizeText"]'), A = h.getAttribute("data-ashlar-upload-size"), S = A ? parseInt(A, 10) : null;
      r.uploadedFiles.set(v, {
        serverId: f || null,
        name: l ? l.textContent.trim() : "",
        size: S !== null && !isNaN(S) ? S : g ? g.textContent.trim() : ""
      });
    }
    const m = this.dom.querySelectorAll('input[type="hidden"]');
    for (let p = 0; p < m.length; p++) {
      const h = m[p];
      if (h.name === r.idsFieldName && h.value && !Array.from(r.uploadedFiles.values()).some(function(v) {
        return String(v.serverId) === String(h.value);
      })) {
        const v = "file-" + ++r.fileIdCounter;
        r.uploadedFiles.set(v, {
          serverId: h.value,
          name: "",
          size: ""
        });
      }
    }
    this._syncHiddenInputs();
  }, s.prototype._syncHiddenInputs = function() {
    const r = this, u = this.dom.querySelectorAll('input[type="hidden"]');
    for (let m = 0; m < u.length; m++)
      u[m].name === r.idsFieldName && u[m].remove();
    for (const [, m] of this.uploadedFiles)
      if (m.serverId) {
        const p = document.createElement("input");
        p.type = "hidden", p.name = r.idsFieldName, p.value = m.serverId, r.dom.appendChild(p);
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
      const m = u.target.closest('[data-ashlar-upload-action="remove"]');
      if (!m || !r.list || !r.list.contains(m) || m.disabled) return;
      const p = m.closest("[data-ashlar-upload-item]");
      if (p) {
        const h = p.getAttribute("data-ashlar-upload-local-id");
        h && r.remove(h);
      }
    }, this._onRequestUpload = function(u) {
      u.detail && u.detail.files && r.upload(u.detail.files);
    }, this._onRequestRemove = function(u) {
      if (u.detail) {
        const m = u.detail.localId !== void 0 ? u.detail.localId : u.detail.serverId;
        m !== void 0 && r.remove(m);
      }
    }, this._onRequestClear = function() {
      r.clear();
    }, this.zone.addEventListener("click", this._onZoneClick), this.input && this.input.addEventListener("change", this._onInputChange), this.zone.addEventListener("dragenter", this._onDragEnter), this.zone.addEventListener("dragover", this._onDragOver), this.zone.addEventListener("dragleave", this._onDragLeave), this.zone.addEventListener("drop", this._onDrop), this.list && this.list.addEventListener("click", this._onListClick), this.dom.addEventListener("ashlar-upload:request-upload", this._onRequestUpload), this.dom.addEventListener("ashlar-upload:request-remove", this._onRequestRemove), this.dom.addEventListener("ashlar-upload:request-clear", this._onRequestClear);
  }, s.prototype.upload = function(r) {
    const u = this, m = Array.from(r);
    for (let p = 0; p < m.length; p++) {
      const h = m[p];
      if (u.maxFiles > 0 && u.uploadedFiles.size >= u.maxFiles) {
        I(u.dom, "ashlar-upload:invalid", {
          file: h,
          reason: "max-files"
        });
        continue;
      }
      if (!mi(h, u.allowedExts)) {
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
      G(u.dom, "ashlar-upload:before-upload", { file: h }).defaultPrevented || u._uploadSingleFile(h);
    }
  }, s.prototype._uploadSingleFile = function(r) {
    const u = this, m = "file-" + ++u.fileIdCounter, p = sa(r.name);
    let h = null;
    if (this.list) {
      const A = rt(this.dom, "ashlar-upload-item", "ashlar-upload");
      if (A && (h = A.firstElementChild, h)) {
        h.setAttribute("data-ashlar-upload-item", ""), h.setAttribute("data-ashlar-upload-local-id", m), h.setAttribute("data-ashlar-upload-ext", p), h.setAttribute("data-ashlar-upload-state", "uploading"), it(h, {
          name: r.name,
          sizeText: "0%",
          removeLabel: u.dict.remove || "Remove",
          uploading: !0,
          error: !1,
          deleting: !1
        });
        const S = h.querySelector('[data-ashlar-upload-action="remove"]');
        S && (S.disabled = !0);
        const C = h.querySelector("[data-ashlar-progress]");
        C && C.setAttribute("data-ashlar-progress", "0"), u.list.appendChild(h);
      }
    }
    const f = new FormData();
    f.append(u.fileFieldName, r);
    const v = this.dom.querySelectorAll("input, select, textarea");
    for (let A = 0; A < v.length; A++) {
      const S = v[A];
      !S.name || S.name === u.idsFieldName || S.type === "file" || (S.type === "checkbox" || S.type === "radio") && !S.checked || f.append(S.name, S.value);
    }
    const l = new XMLHttpRequest();
    u.uploadedFiles.set(m, {
      serverId: null,
      name: r.name,
      size: r.size,
      xhr: l
    }), l.upload.addEventListener("progress", function(A) {
      if (A.lengthComputable) {
        const S = Math.round(A.loaded / A.total * 100);
        if (h) {
          const C = h.querySelector("[data-ashlar-progress]");
          C && C.setAttribute("data-ashlar-progress", String(S)), it(h, { sizeText: S + "%" });
        }
        I(u.dom, "ashlar-upload:progress", {
          localId: m,
          file: r,
          percent: S,
          loaded: A.loaded,
          total: A.total
        });
      }
    }), l.addEventListener("load", function() {
      const A = u.uploadedFiles.get(m);
      if (A && delete A.xhr, l.status >= 200 && l.status < 300) {
        let S;
        try {
          S = JSON.parse(l.responseText);
        } catch (q) {
          g(u.dict.error || "Error", l.status, q);
          return;
        }
        const C = S.id || S.serverId;
        if (h) {
          h.removeAttribute("data-ashlar-upload-state"), C && h.setAttribute("data-ashlar-upload-id", String(C)), it(h, {
            sizeText: i(S.size || r.size, u.locale, u.dict),
            uploading: !1
          });
          const q = h.querySelector('[data-ashlar-upload-action="remove"]');
          q && (q.disabled = !1);
        }
        A && (A.serverId = C, A.size = S.size || r.size, A.name = S.name || r.name), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:uploaded", {
          localId: m,
          serverId: C,
          name: S.name || r.name,
          size: S.size || r.size,
          response: S
        });
      } else {
        let S = "";
        try {
          S = JSON.parse(l.responseText).message || "";
        } catch {
        }
        g(S, l.status, null);
      }
    }), l.addEventListener("error", function() {
      const A = u.uploadedFiles.get(m);
      A && delete A.xhr, g("", 0, null);
    });
    function g(A, S, C) {
      if (h) {
        h.setAttribute("data-ashlar-upload-state", "error"), it(h, {
          sizeText: u.dict.error || "Error",
          uploading: !1,
          error: !0
        });
        const q = h.querySelector('[data-ashlar-upload-action="remove"]');
        q && (q.disabled = !1);
      }
      I(u.dom, "ashlar-upload:error", {
        file: r,
        message: A,
        status: S,
        error: C
      });
    }
    u.uploadUrl ? (l.open("POST", u.uploadUrl), l.setRequestHeader("X-CSRF-TOKEN", o()), l.setRequestHeader("X-Requested-With", "XMLHttpRequest"), l.setRequestHeader("Accept", "application/json"), l.send(f)) : j("[ashlar-upload] No upload URL configured (missing data-ashlar-upload)");
  }, s.prototype.remove = function(r) {
    const u = this;
    let m = null, p = null;
    if (u.uploadedFiles.has(r))
      m = r, p = u.uploadedFiles.get(r);
    else
      for (const [l, g] of u.uploadedFiles)
        if (String(g.serverId) === String(r)) {
          m = l, p = g;
          break;
        }
    if (!m || !p || G(u.dom, "ashlar-upload:before-remove", {
      localId: m,
      serverId: p.serverId
    }).defaultPrevented) return;
    const f = u.list ? u.list.querySelector('[data-ashlar-upload-local-id="' + m + '"]') : null;
    if (p.xhr && typeof p.xhr.abort == "function" && p.xhr.abort(), !p.serverId) {
      f && f.remove(), u.uploadedFiles.delete(m), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:removed", { localId: m, serverId: null });
      return;
    }
    let v = null;
    if (u.deleteUrlPattern ? v = u.deleteUrlPattern.replace("{id}", encodeURIComponent(p.serverId)) : u.uploadUrl && u.uploadUrl.includes("{id}") && (v = u.uploadUrl.replace("{id}", encodeURIComponent(p.serverId))), !v) {
      f && f.remove(), u.uploadedFiles.delete(m), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:removed", { localId: m, serverId: p.serverId });
      return;
    }
    f && (f.setAttribute("data-ashlar-upload-state", "deleting"), it(f, { deleting: !0 })), fetch(v, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": o(),
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/json"
      }
    }).then(function(l) {
      l.ok ? (f && f.remove(), u.uploadedFiles.delete(m), u._syncHiddenInputs(), I(u.dom, "ashlar-upload:removed", {
        localId: m,
        serverId: p.serverId
      })) : (f && (f.removeAttribute("data-ashlar-upload-state"), it(f, { deleting: !1 })), I(u.dom, "ashlar-upload:error", {
        file: p,
        message: "",
        status: l.status
      }));
    }).catch(function(l) {
      f && (f.removeAttribute("data-ashlar-upload-state"), it(f, { deleting: !1 })), I(u.dom, "ashlar-upload:error", {
        file: p,
        message: "",
        status: 0,
        error: l
      });
    });
  }, s.prototype.clear = function() {
    const r = this;
    if (!G(r.dom, "ashlar-upload:before-clear", {}).defaultPrevented) {
      for (const [, m] of this.uploadedFiles)
        if (m.xhr && typeof m.xhr.abort == "function" && m.xhr.abort(), m.serverId) {
          let p = null;
          r.deleteUrlPattern ? p = r.deleteUrlPattern.replace("{id}", encodeURIComponent(m.serverId)) : r.uploadUrl && r.uploadUrl.includes("{id}") && (p = r.uploadUrl.replace("{id}", encodeURIComponent(m.serverId))), p && fetch(p, {
            method: "DELETE",
            headers: {
              "X-CSRF-TOKEN": o(),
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
  }, z(t, e, s, "ashlar-upload", {
    attributes: d
  });
})();
function oa(t, e) {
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
function la(t) {
  if (t == null || t === "") return "";
  const e = String(t);
  if (typeof TextEncoder < "u" && typeof btoa < "u") {
    const n = new TextEncoder().encode(e);
    let a = "";
    const d = n.length;
    for (let c = 0; c < d; c++)
      a += String.fromCharCode(n[c]);
    return btoa(a);
  }
  return typeof Buffer < "u" ? Buffer.from(e, "utf-8").toString("base64") : "";
}
function ca(t) {
  if (t == null || t === "") return "";
  try {
    const e = String(t).trim();
    if (typeof atob < "u" && typeof TextDecoder < "u") {
      const n = atob(e), a = new Uint8Array(n.length);
      for (let d = 0; d < n.length; d++)
        a[d] = n.charCodeAt(d);
      return new TextDecoder().decode(a);
    }
    if (typeof Buffer < "u")
      return Buffer.from(e, "base64").toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function da(t, e) {
  const n = String(e || "ashlar-ashlar");
  let a;
  typeof TextEncoder < "u" ? a = new TextEncoder().encode(n) : typeof Buffer < "u" ? a = Buffer.from(n, "utf-8") : a = [108, 110];
  const d = a.length || 1, c = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++)
    c[i] = t[i] ^ a[i % d];
  return c;
}
function ua(t, e = "ashlar-ashlar") {
  if (t == null || t === "") return "";
  const n = String(t);
  let a;
  if (typeof TextEncoder < "u")
    a = new TextEncoder().encode(n);
  else if (typeof Buffer < "u")
    a = Buffer.from(n, "utf-8");
  else
    return "";
  const d = da(a, e);
  let c = "";
  for (let i = 0; i < d.length; i++)
    c += String.fromCharCode(d[i]);
  return typeof btoa < "u" ? btoa(c) : typeof Buffer < "u" ? Buffer.from(d).toString("base64") : "";
}
function ha(t, e = "ashlar-ashlar") {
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
    const d = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++)
      d[i] = a.charCodeAt(i);
    const c = da(d, e);
    if (typeof TextDecoder < "u")
      return new TextDecoder().decode(c);
    if (typeof Buffer < "u")
      return Buffer.from(c).toString("utf-8");
  } catch {
    return t;
  }
  return t;
}
function fa(t) {
  if (typeof t == "number" || typeof t == "string" && /^-?\d+$/.test(String(t).trim()))
    return { codec: "rot", shift: Number(t) || 13, key: "ashlar-ashlar" };
  if (t && typeof t == "object") {
    const e = (t.codec || (t.key ? "xor" : "rot")).toLowerCase().trim(), n = e === "xor" || e === "base64" ? e : "rot", a = Number(t.shift) || 13, d = t.key || "ashlar-ashlar";
    return { codec: n, shift: a, key: d };
  }
  return { codec: "rot", shift: 13, key: "ashlar-ashlar" };
}
function _i(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = fa(e);
  return n.codec === "base64" ? la(t) : n.codec === "xor" ? ua(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => oa(a, n.shift));
}
function je(t, e = 13) {
  if (t == null || (typeof t != "string" && (t = String(t)), t.length === 0)) return "";
  const n = fa(e);
  return n.codec === "base64" ? ca(t) : n.codec === "xor" ? ha(t, n.key) : t.replace(/[a-zA-Z0-9]/g, (a) => oa(a, -n.shift));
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
  function d(i) {
    return i[e] ? i[e] : (i[e] = this, this.dom = i, this._originalTextNodes = null, this._originalHref = null, this.deobfuscate(), this);
  }
  d.prototype.deobfuscate = function() {
    const i = !!(this.dom.matches && (this.dom.matches("a") || this.dom.matches("area")));
    if (this._originalHref === null && i && this.dom.hasAttribute("href") && (this._originalHref = this.dom.getAttribute("href")), (!this._originalTextNodes || this._originalTextNodes.length === 0 || this._originalTextNodes.some((l) => !this.dom.contains(l.node))) && (this._originalTextNodes = [], typeof document < "u" && document.createTreeWalker)) {
      const l = document.createTreeWalker(this.dom, NodeFilter.SHOW_TEXT, {
        acceptNode: function(g) {
          return g.parentElement && g.parentElement.hasAttribute("data-ashlar-external-links-hint") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      for (; l.nextNode(); )
        this._originalTextNodes.push({
          node: l.currentNode,
          raw: l.currentNode.nodeValue
        });
    }
    const s = this.dom.getAttribute(t), r = parseInt(s, 10), u = isNaN(r) ? 13 : r, m = (this.dom.getAttribute("data-ashlar-obfuscator-codec") || "").toLowerCase().trim(), p = this.dom.getAttribute("data-ashlar-obfuscator-key");
    let h = "rot";
    m === "xor" || m === "base64" ? h = m : p && (h = "xor");
    const f = p || "ashlar-ashlar", v = { codec: h, shift: u, key: f };
    if (this._originalTextNodes)
      for (let l = 0; l < this._originalTextNodes.length; l++) {
        const g = this._originalTextNodes[l];
        g.node && g.raw && g.raw.length > 0 && (g.node.nodeValue = je(g.raw, v));
      }
    if (i && this._originalHref) {
      const l = je(this._originalHref, v);
      this.dom.setAttribute("href", l);
    }
    I(this.dom, "ashlar-obfuscator:deobfuscated", {
      target: this.dom,
      codec: h,
      shift: u,
      key: h === "xor" ? f : null
    });
  }, d.prototype.destroy = function() {
    if (this.dom[e]) {
      if (this._originalTextNodes)
        for (let i = 0; i < this._originalTextNodes.length; i++) {
          const o = this._originalTextNodes[i];
          o.node && o.raw && (o.node.nodeValue = o.raw);
        }
      this._originalHref !== null && this.dom.setAttribute("href", this._originalHref), delete this.dom[e];
    }
  };
  const c = z(t, e, d, "ashlar-obfuscator", {
    attributes: a
  });
  c.obfuscate = _i, c.deobfuscate = je, c.utf8ToBase64 = la, c.base64ToUtf8 = ca, c.xorObfuscate = ua, c.xorDeobfuscate = ha;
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
  function d(o) {
    return ((o.closest("[data-ashlar-external-links-label]") || document.documentElement).getAttribute("data-ashlar-external-links-label") || "").trim() || n["data-ashlar-external-links-label"].fallback;
  }
  function c(o) {
    return this.dom = o, this._added = null, this.sync(), this;
  }
  c.prototype.sync = function() {
    const o = a(this.dom);
    o && !this._added ? this._decorate() : !o && this._added && this._restore();
  }, c.prototype._decorate = function() {
    const o = this.dom;
    if (o.getAttribute("data-ashlar-external-link") === "processed") return;
    const s = ["noopener", "noreferrer"].filter((u) => !o.relList.contains(u)), r = document.createElement("span");
    r.setAttribute("data-ashlar-external-links-hint", ""), r.textContent = d(o), this._added = { target: o.getAttribute("target"), rel: s, hint: r }, o.target = "_blank", o.relList.add(...s), o.appendChild(r), o.setAttribute("data-ashlar-external-link", "processed"), I(o, "ashlar-external-links:processed", {
      link: o,
      href: o.href
    });
  }, c.prototype._restore = function() {
    const o = this.dom, s = this._added;
    s && (this._added = null, s.hint.remove(), s.target === null ? o.removeAttribute("target") : o.setAttribute("target", s.target), o.relList.remove(...s.rel), o.relList.length || o.removeAttribute("rel"), o.removeAttribute("data-ashlar-external-link"));
  }, c.prototype.destroy = function() {
    this._restore(), delete this.dom[e];
  };
  const i = z(t, e, c, "ashlar-external-links", {
    attributes: n,
    onAttributeChange: function(o) {
      o[e].sync();
    }
  });
  i.process = function(o) {
    const s = o || document.body;
    i(s);
    for (const r of s.querySelectorAll(t)) r[e].sync();
  }, Gt(), document.addEventListener("ashlar-core:locale-change", function() {
    for (const o of document.querySelectorAll("[data-ashlar-external-links-hint]"))
      o.textContent = d(o.parentElement);
  }), mt(function() {
    document.body.addEventListener("click", function(o) {
      const s = o.target.closest("a, area");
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
  function d(g) {
    n && (n.textContent = g, n.classList.add("ashlar-link-status--visible"));
  }
  function c() {
    n && n.classList.remove("ashlar-link-status--visible");
  }
  function i(g, A) {
    if (A.target.closest("a, button, input, select, textarea")) return;
    const S = g.querySelector("a");
    if (!S) return;
    const C = S.getAttribute("href");
    if (!C || !Nt(C, "href")) return;
    if (A.ctrlKey || A.metaKey || A.button === 1) {
      window.open(C, "_blank", "noopener,noreferrer");
      return;
    }
    G(g, "ashlar-link:navigate", { target: g, href: C, link: S }).defaultPrevented || S.click();
  }
  function o(g) {
    const A = g.querySelector("a");
    if (!A) return;
    const S = A.getAttribute("href");
    S && d(S);
  }
  function s() {
    c();
  }
  function r(g) {
    g[e + "Row"] || !g.querySelector("a") || (g[e + "Row"] = !0, g._ashlarLinkClick = function(S) {
      i(g, S);
    }, g._ashlarLinkEnter = function() {
      o(g);
    }, g.addEventListener("click", g._ashlarLinkClick), g.addEventListener("mouseenter", g._ashlarLinkEnter), g.addEventListener("mouseleave", s));
  }
  function u(g) {
    g[e + "Row"] && (g._ashlarLinkClick && g.removeEventListener("click", g._ashlarLinkClick), g._ashlarLinkEnter && g.removeEventListener("mouseenter", g._ashlarLinkEnter), g.removeEventListener("mouseleave", s), delete g._ashlarLinkClick, delete g._ashlarLinkEnter, delete g[e + "Row"]);
  }
  function m(g) {
    if (!g[e + "Init"]) return;
    const A = g.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && g.querySelector("tbody") || g;
      for (const C of S.querySelectorAll("tr"))
        u(C);
    } else
      u(g);
    delete g[e + "Init"];
  }
  function p(g) {
    if (g[e + "Init"]) return;
    g[e + "Init"] = !0;
    const A = g.tagName;
    if (A === "TABLE" || A === "TBODY") {
      const S = A === "TABLE" && g.querySelector("tbody") || g;
      for (const C of S.querySelectorAll("tr"))
        r(C);
    } else
      r(g);
  }
  function h(g) {
    g.hasAttribute && g.hasAttribute(t) && p(g);
    const A = g.querySelectorAll ? g.querySelectorAll("[" + t + "]") : [];
    for (const S of A)
      p(S);
  }
  function f() {
    mt(function() {
      De({
        query: "[" + t + "]",
        onInit: function(g) {
          h(g);
        },
        onSubtreeChange: function(g, A) {
          for (let S = 0; S < A.addedNodes.length; S++) {
            const C = A.addedNodes[S];
            if (C.nodeType === 1) {
              if (C.tagName === "TR")
                r(C);
              else if (C.querySelectorAll) {
                const q = C.querySelectorAll("tr");
                for (let y = 0; y < q.length; y++)
                  r(q[y]);
              }
            }
          }
        }
      }), $t([t], function(g) {
        g.hasAttribute && g.hasAttribute(t) ? h(g) : m(g);
      });
    }, "ashlar-link");
  }
  function v(g) {
    h(g);
  }
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar[e] = { init: v, destroy: m });
  function l() {
    a(), f(), v(document.body);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", l) : l();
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
  function a(d) {
    if (d[e]) return d[e];
    if (!(!d || d.tagName !== "A" && d.tagName !== "BUTTON"))
      return d[e] = this, this.dom = d, this._handleClick = this._handleClick.bind(this), this.dom.addEventListener("click", this._handleClick), this;
  }
  a.prototype._handleClick = function(d) {
    if (this.dom.tagName === "A" && (d.ctrlKey || d.metaKey || d.shiftKey || d.altKey || d.button !== 0))
      return;
    let c = (this.dom.getAttribute("data-ashlar-scroll") || "").trim();
    if (c || (c = (this.dom.getAttribute("href") || "").trim()), !c || c === "#")
      return;
    !c.startsWith("#") && !c.startsWith(".") && !c.startsWith("[") && (c = "#" + c);
    let i = null;
    try {
      i = document.querySelector(c);
    } catch {
      const f = c.replace(/^#/, "");
      i = document.getElementById(f);
    }
    if (!i) return;
    d.preventDefault();
    const o = this.dom.getAttribute("data-ashlar-scroll-set");
    if (o) {
      const h = o.indexOf(":");
      if (h !== -1) {
        const f = o.slice(0, h).trim(), v = o.slice(h + 1).trim();
        try {
          const l = document.querySelector(f);
          l && (l.value = v, l.dispatchEvent(new Event("input", { bubbles: !0 })), l.dispatchEvent(new Event("change", { bubbles: !0 })));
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
    const p = this.dom.getAttribute("data-ashlar-scroll-focus");
    if (p !== "false" && p !== "0") {
      const h = parseInt(this.dom.getAttribute("data-ashlar-scroll-delay"), 10), f = isNaN(h) ? 450 : h;
      window.setTimeout(function() {
        let v = null;
        if (p && p !== "true" && p !== "1")
          try {
            v = document.querySelector(p);
          } catch {
          }
        v || (v = i.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])')), !v && i.getAttribute("tabindex") !== null && (v = i), v && typeof v.focus == "function" && v.focus({ preventScroll: !0 });
      }, f);
    }
    I(this.dom, "ashlar-scroll:scrolled", {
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
function bi(t) {
  if (!t.length) return "";
  const e = t[t.length - 1];
  if (e.fullyVisible) return e.id;
  for (let n = t.length - 1; n >= 0; n--)
    if (t[n].inZone) return t[n].id;
  return "";
}
function yi(t) {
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
  }, d = "0px 0px -60% 0px";
  function c(s) {
    this.dom = s, this._links = /* @__PURE__ */ new Map(), this._geometry = /* @__PURE__ */ new Map(), this._sections = [], this._committed = s.getAttribute(t) || "";
    const r = s.querySelectorAll('a[href^="#"]');
    for (let m = 0; m < r.length; m++) {
      const p = yi(r[m].getAttribute("href")), h = p ? document.getElementById(p) : null;
      h && (this._links.has(p) || (this._links.set(p, []), this._sections.push(h), this._geometry.set(p, { inZone: !1, fullyVisible: !1 })), this._links.get(p).push(r[m]));
    }
    if (this._sections.sort(function(m, p) {
      return m.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    }), i(this, this._committed, !0), !this._sections.length) return this;
    const u = this;
    this._zone = new IntersectionObserver(function(m) {
      for (let p = 0; p < m.length; p++)
        u._geometry.get(m[p].target.id).inZone = m[p].isIntersecting;
      u._update();
    }, { rootMargin: d, threshold: 0 }), this._end = new IntersectionObserver(function(m) {
      for (let p = 0; p < m.length; p++)
        u._geometry.get(m[p].target.id).fullyVisible = m[p].intersectionRatio >= 0.98;
      u._update();
    }, { threshold: [0.98, 1] });
    for (let m = 0; m < this._sections.length; m++) this._zone.observe(this._sections[m]);
    return this._end.observe(this._sections[this._sections.length - 1]), this;
  }
  c.prototype._update = function() {
    const s = this, r = bi(this._sections.map(function(u) {
      const m = s._geometry.get(u.id);
      return { id: u.id, inZone: m.inZone, fullyVisible: m.fullyVisible };
    }));
    r !== (this.dom.getAttribute(t) || "") && this.dom.setAttribute(t, r);
  }, c.prototype.destroy = function() {
    this.dom[e] && (this._zone && this._zone.disconnect(), this._end && this._end.disconnect(), i(this, this._committed, !1), delete this.dom[e]);
  };
  function i(s, r, u) {
    const m = r ? s._links.get(r) : null;
    if (m)
      for (let p = 0; p < m.length; p++)
        u ? m[p].setAttribute("aria-current", n) : m[p].removeAttribute("aria-current");
  }
  function o(s) {
    const r = s[e];
    if (!r) return;
    const u = r._committed, m = s.getAttribute(t) || "";
    if (m === u) return;
    if (G(s, "ashlar-scrollspy:before-change", { from: u, to: m }).defaultPrevented) {
      s.setAttribute(t, u);
      return;
    }
    i(r, u, !1), i(r, m, !0), r._committed = m;
    const h = m ? r._links.get(m) : null;
    I(s, "ashlar-scrollspy:change", { from: u, to: m, link: h ? h[0] : null });
  }
  z(t, e, c, "ashlar-scrollspy", {
    attributes: a
  });
})();
function vi(t) {
  const e = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - e, 3);
}
function wi(t, e, n, a) {
  const c = t != null && String(t).trim() !== "" ? String(t).trim() : Sn(String(e || ""), n, a);
  if (!/^-?\d+(\.\d+)?$/.test(c)) return null;
  const i = c.indexOf(".");
  return {
    value: parseFloat(c),
    decimals: i === -1 ? 0 : c.length - i - 1
  };
}
function Ai(t, e, n) {
  const a = Math.pow(10, n);
  return Math.round(t * vi(e) * a) / a;
}
(function() {
  const t = "data-ashlar-count", e = "ashlarCount";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-count": { effect: f, type: "enum", values: ["idle", "done"], fallback: "idle", description: "Control state: idle (armed, counts up when it enters the viewport) or done (final value shown). Write idle to re-arm." },
    "data-ashlar-count-duration": { prop: "duration", type: "integer", fallback: 1600, min: 0, description: "Count-up duration in milliseconds" }
  }, a = J(n), d = /* @__PURE__ */ new Set();
  let c = null;
  function i(v) {
    for (let l = 0; l < v.length; l++) {
      const g = v[l];
      if (!g.isIntersecting) continue;
      const A = g.target[e];
      s(A, g.target), A && A._run();
    }
  }
  function o(v) {
    c || (c = new IntersectionObserver(i, { threshold: 0.4 })), d.add(v), c.observe(v.dom);
  }
  function s(v, l) {
    v && d.delete(v), c && c.unobserve(l), c && d.size === 0 && (c.disconnect(), c = null);
  }
  function r(v) {
    return v.getAttribute(t) === "done" ? "done" : "idle";
  }
  const u = /* @__PURE__ */ new Set();
  let m = !1;
  function p() {
    Gt(), !m && (m = !0, document.addEventListener("ashlar-core:locale-change", function() {
      u.forEach(function(v) {
        v._onLocaleChange();
      });
    }));
  }
  function h(v) {
    return this.dom = v, X(this, v, a), this.isRunning = !1, this._frame = 0, this._authored = v.textContent, this._parsed = this._target(), this._committed = r(v), u.add(this), p(), this._committed === "idle" && this._arm(), this;
  }
  h.prototype._target = function() {
    const v = this.dom.getAttribute("value") || this.dom.getAttribute("data-ashlar-value"), l = ie(Z(this.dom));
    return wi(v, this._authored, l.groupSep, l.decimalSep);
  }, h.prototype._onLocaleChange = function() {
    const v = this._target() || this._parsed;
    if (!v) return;
    this._parsed = v;
    const l = nt(v.value, Z(this.dom), { maxDecimals: v.decimals });
    this._authored = l, this.isRunning || (this.dom.textContent = l);
  }, h.prototype._arm = function() {
    if (!this.isRunning) {
      this._authored = this.dom.textContent;
      const v = this._target();
      v && (this._parsed = v);
    }
    o(this);
  }, h.prototype._run = function() {
    const v = this.dom, l = this._target() || this._parsed;
    if (!l) {
      v.setAttribute(t, "done");
      return;
    }
    if (this._parsed = l, G(v, "ashlar-count:before-start", { value: l.value }).defaultPrevented || ae() || !(this.duration > 0)) {
      v.setAttribute(t, "done");
      return;
    }
    const A = this, S = this.duration, C = performance.now();
    this.isRunning = !0, I(v, "ashlar-count:start", { value: l.value });
    function q(y) {
      if (!document.body.contains(v)) {
        A.isRunning = !1, A._frame = 0;
        return;
      }
      const b = (y - C) / S;
      if (b >= 1) {
        A._frame = 0, v.setAttribute(t, "done");
        return;
      }
      v.textContent = nt(Ai(l.value, b, l.decimals), Z(v), { maxDecimals: l.decimals }), A._frame = requestAnimationFrame(q);
    }
    this._frame = requestAnimationFrame(q);
  }, h.prototype._stop = function() {
    this._frame && cancelAnimationFrame(this._frame), this._frame = 0, this.isRunning && (this.dom.textContent = this._authored), this.isRunning = !1;
  }, h.prototype.destroy = function() {
    this.dom[e] && (u.delete(this), this._stop(), s(this, this.dom), delete this.dom[e]);
  };
  function f(v) {
    const l = v[e];
    if (!l) return;
    const g = r(v);
    if (g === l._committed) return;
    if (l._committed = g, g === "idle") {
      l._arm();
      return;
    }
    s(l, v), l._stop(), v.textContent = l._authored;
    const A = l._target();
    I(v, "ashlar-count:done", { value: A ? A.value : null });
  }
  z(t, e, h, "ashlar-count", {
    attributes: n
  });
})();
function Ei(t, e, n) {
  return e <= 0 || t < n ? "shown" : "idle";
}
function Si(t, e, n) {
  return Math.min(Math.max(0, t) * e, n);
}
(function() {
  const t = "data-ashlar-reveal", e = "ashlarReveal";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-reveal": { effect: f, type: "enum", values: ["idle", "shown"], fallback: "shown", description: "Control state. Bare: decided on load (visible content stays visible, content below the viewport is armed). idle: hidden, plays the entrance when it scrolls into view. shown: visible." }
  }, a = 700, d = "cubic-bezier(0.2, 0.7, 0.2, 1)", c = 90, i = 450, o = [
    { opacity: 0, translate: "0 1.5rem" },
    { opacity: 1, translate: "0 0" }
  ], s = /* @__PURE__ */ new Set();
  let r = null;
  function u(v) {
    let l = 0;
    for (let g = 0; g < v.length; g++) {
      const A = v[g], S = A.target[e];
      if (S) {
        if (S._committed === "auto") {
          const C = A.boundingClientRect, q = Ei(C.top, C.bottom, window.innerHeight);
          q === "shown" && p(S), S._quiet = q === "shown", A.target.setAttribute(t, q);
          continue;
        }
        A.isIntersecting && (S._delay = Si(l++, c, i), A.target.setAttribute(t, "shown"));
      }
    }
  }
  function m(v) {
    r || (r = new IntersectionObserver(u, { rootMargin: "0px 0px -8% 0px", threshold: 0 })), s.add(v), r.observe(v.dom);
  }
  function p(v) {
    s.delete(v) && (r && r.unobserve(v.dom), r && s.size === 0 && (r.disconnect(), r = null));
  }
  function h(v) {
    this.dom = v, this._animation = null, this._delay = 0, this._quiet = !1;
    const l = v.getAttribute(t);
    return this._committed = l === "idle" || l === "shown" ? l : "auto", ae() && this._committed !== "shown" ? (this._committed = "shown", v.setAttribute(t, "shown"), this) : (this._committed !== "shown" && m(this), this);
  }
  h.prototype._play = function() {
    if (this._animation && this._animation.cancel(), typeof this.dom.animate != "function" || ae()) return;
    const v = this;
    this._animation = this.dom.animate(o, {
      duration: a,
      delay: this._delay,
      easing: d,
      fill: "backwards"
    }), this._animation.onfinish = function() {
      v._animation = null;
    };
  }, h.prototype.destroy = function() {
    this.dom[e] && (p(this), this._animation && this._animation.cancel(), this._animation = null, delete this.dom[e]);
  };
  function f(v) {
    const l = v[e];
    if (!l) return;
    const g = v.getAttribute(t) === "idle" ? "idle" : "shown";
    if (g === l._committed) return;
    if (g === "idle") {
      l._animation && l._animation.cancel(), l._animation = null, l._committed = "idle", m(l);
      return;
    }
    if (l._quiet) {
      l._quiet = !1, l._committed = "shown";
      return;
    }
    if (G(v, "ashlar-reveal:before-show", { target: v }).defaultPrevented) {
      v.setAttribute(t, "idle");
      return;
    }
    p(l), l._committed = "shown", l._play(), l._delay = 0, I(v, "ashlar-reveal:show", { target: v });
  }
  z(t, e, h, "ashlar-reveal", {
    attributes: n
  });
})();
function Ti(t, e, n) {
  const a = t.index;
  if (t.phase === "hold")
    return { state: { index: a, chars: t.chars, phase: "erase" }, wait: n.erase };
  if (t.phase === "erase") {
    const c = t.chars - 1;
    return c <= 0 ? { state: { index: (a + 1) % e.length, chars: 0, phase: "type" }, wait: n.gap } : { state: { index: a, chars: c, phase: "erase" }, wait: n.erase };
  }
  const d = t.chars + 1;
  return d >= e[a] ? { state: { index: a, chars: e[a], phase: "hold" }, wait: n.hold } : { state: { index: a, chars: d, phase: "type" }, wait: n.type };
}
function ki(t, e) {
  return Array.from(t).slice(0, Math.max(0, e)).join("");
}
(function() {
  const t = "data-ashlar-typewriter", e = "ashlarTypewriter";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-typewriter": { effect: o, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (phrases rotate) or paused (current phrase shown in full)" },
    "data-ashlar-typewriter-speed": { prop: "speed", type: "integer", fallback: 70, min: 10, description: "Milliseconds per typed character; erasing runs twice as fast" },
    "data-ashlar-typewriter-hold": { prop: "hold", type: "integer", fallback: 1800, min: 0, description: "Milliseconds a complete phrase stays on screen" }
  }, a = J(n), d = 350, c = 300;
  function i(s) {
    this.dom = s, X(this, s, a), this._items = [];
    for (let u = 0; u < s.children.length; u++)
      s.children[u].tagName === "LI" && this._items.push(s.children[u]);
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
      u.type === "focusout" && s.contains(u.relatedTarget) || (r._held = !1);
    }, s.addEventListener("pointerenter", this._onHold), s.addEventListener("pointerleave", this._onRelease), s.addEventListener("focusin", this._onHold), s.addEventListener("focusout", this._onRelease), this._committed = s.getAttribute(t) === "paused" ? "paused" : "running", this._committed === "running" && (s.getAttribute(t) !== "running" && s.setAttribute(t, "running"), this._schedule(this.hold)), this;
  }
  i.prototype._timing = function() {
    const s = this.speed;
    return { type: s, erase: Math.round(s / 2), hold: this.hold, gap: d };
  }, i.prototype._render = function() {
    const s = this._state;
    for (let r = 0; r < this._items.length; r++) {
      const u = this._items[r];
      r === s.index ? (u.removeAttribute("hidden"), u.textContent = ki(this._texts[r], s.chars)) : (u.setAttribute("hidden", ""), u.textContent = this._texts[r]);
    }
  }, i.prototype._schedule = function(s) {
    const r = this;
    clearTimeout(this._timer), this._timer = setTimeout(function() {
      r._tick();
    }, s);
  }, i.prototype._tick = function() {
    if (this._timer = 0, !document.body.contains(this.dom)) return;
    if (this._held || document.hidden) {
      this._schedule(c);
      return;
    }
    const s = Ti(this._state, this._lengths, this._timing());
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
    const u = r._committed, m = s.getAttribute(t) === "paused" ? "paused" : "running";
    if (m === u) return;
    const p = m === "paused";
    if ((p ? G(s, "ashlar-typewriter:before-pause", { index: r._state.index }) : G(s, "ashlar-typewriter:before-resume", { index: r._state.index })).defaultPrevented) {
      s.setAttribute(t, u);
      return;
    }
    r._committed = m, r._complete(), p ? I(s, "ashlar-typewriter:pause", { index: r._state.index }) : (r._schedule(r.hold), I(s, "ashlar-typewriter:resume", { index: r._state.index }));
  }
  z(t, e, i, "ashlar-typewriter", {
    attributes: n
  });
})();
function Ci(t, e) {
  return t > 0 ? Math.max(1, Math.ceil(e / t)) * 2 : 2;
}
(function() {
  const t = "data-ashlar-marquee", e = "ashlarMarquee", n = "data-ashlar-marquee-clone";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = {
    "data-ashlar-marquee": { effect: c, type: "enum", values: ["running", "paused"], fallback: "running", description: "Control state: running (track scrolls) or paused. A bare host becomes running once its copies are in place." }
  };
  function d(i) {
    this.dom = i, this._originals = [];
    for (let s = 0; s < i.children.length; s++)
      i.children[s].tagName === "LI" && this._originals.push(i.children[s]);
    if (this._clones = [], this._inert = !this._originals.length || !i.parentElement || ae(), this._inert) return this;
    this._committed = i.getAttribute(t) === "paused" ? "paused" : "running";
    const o = this;
    return this._resize = new ResizeObserver(function() {
      o._fill();
    }), this._resize.observe(i.parentElement), this;
  }
  d.prototype._fill = function() {
    const i = 1 + this._clones.length / this._originals.length, o = this.dom.scrollWidth / i, s = Ci(o, this.dom.parentElement.clientWidth);
    for (let r = i; r < s; r++)
      for (let u = 0; u < this._originals.length; u++) {
        const m = this._originals[u].cloneNode(!0);
        m.setAttribute(n, ""), m.setAttribute("aria-hidden", "true"), m.setAttribute("inert", "");
        const p = m.querySelectorAll("[id]");
        for (let h = 0; h < p.length; h++) p[h].removeAttribute("id");
        m.removeAttribute("id"), this.dom.appendChild(m), this._clones.push(m);
      }
    this.dom.getAttribute(t) || this.dom.setAttribute(t, this._committed);
  }, d.prototype.destroy = function() {
    if (this.dom[e]) {
      this._resize && this._resize.disconnect();
      for (let i = 0; i < this._clones.length; i++) this._clones[i].remove();
      this._clones = [], delete this.dom[e];
    }
  };
  function c(i) {
    const o = i[e];
    if (!o || o._inert) return;
    const s = o._committed, r = i.getAttribute(t) === "paused" ? "paused" : "running";
    if (r === s) return;
    const u = r === "paused";
    if ((u ? G(i, "ashlar-marquee:before-pause", { target: i }) : G(i, "ashlar-marquee:before-resume", { target: i })).defaultPrevented) {
      i.setAttribute(t, s);
      return;
    }
    o._committed = r, u ? I(i, "ashlar-marquee:pause", { target: i }) : I(i, "ashlar-marquee:resume", { target: i });
  }
  z(t, e, d, "ashlar-marquee", {
    attributes: a
  });
})();
const te = ["Ctrl", "Alt", "Shift", "Meta"], Li = {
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
function pa(t) {
  if (t === " ") return "Space";
  const e = String(t || "").trim();
  if (!e) return "";
  const n = Li[e.toLowerCase()];
  return n || (e.length === 1 || /^f\d{1,2}$/i.test(e) ? e.toUpperCase() : e.charAt(0).toUpperCase() + e.slice(1));
}
function ma(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return "";
  const n = e.split("+"), a = /* @__PURE__ */ new Set();
  let d = "";
  for (let i = 0; i < n.length; i++) {
    const o = pa(n[i]);
    if (!o) return "";
    if (te.indexOf(o) !== -1) {
      a.add(o);
      continue;
    }
    if (d) return "";
    d = o;
  }
  if (!d) return "";
  const c = [];
  for (let i = 0; i < te.length; i++)
    a.has(te[i]) && c.push(te[i]);
  return c.push(d), c.join("+");
}
function xi(t) {
  const e = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  if (!e) return [];
  const n = e.split(/[\s,]+/), a = [];
  for (let d = 0; d < n.length; d++) {
    const c = ma(n[d]);
    c && a.indexOf(c) === -1 && a.push(c);
  }
  return a;
}
function qi(t, e) {
  const n = String(e || "").trim();
  if (!n || /[\s,]/.test(n)) return "";
  const a = String(t || "").replace(/\s*\+\s*/g, "+").trim();
  return /[\s,]/.test(a) ? "" : ma(a ? a + "+" + n : n);
}
function Ii(t) {
  if (!t) return "";
  const e = pa(t.key);
  if (!e || te.indexOf(e) !== -1) return "";
  const n = [];
  return t.ctrlKey && n.push("Ctrl"), t.altKey && n.push("Alt"), t.shiftKey && n.push("Shift"), t.metaKey && n.push("Meta"), n.push(e), n.join("+");
}
function Ri(t) {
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
function Di(t, e, n, a) {
  if (!t || !e || n !== "click" || t.target !== e || t.ctrlKey || t.altKey || t.shiftKey || t.metaKey) return !1;
  const d = String(e.tagName || "").toLowerCase();
  return d === "button" ? a === "Enter" || a === "Space" : d === "a" && e.hasAttribute && e.hasAttribute("href") && a === "Enter";
}
(function() {
  const t = "data-ashlar-key", e = "ashlarKey", n = "data-ashlar-key-target", a = "data-ashlar-key-allow-input", d = "data-ashlar-key-modifier", c = "data-ashlar-key-for", i = "ashlarKeyFor";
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
    S && !A.hasAttribute(c) && S.destroy();
  }
  const r = {
    "data-ashlar-key": { type: "string", effect: o, description: "Keyboard shortcut combination (e.g. meta+k, ctrl+s)" },
    "data-ashlar-key-target": { type: "string", effect: o, description: "Target element selector or ID to receive synthetic click or focus" },
    "data-ashlar-key-allow-input": { type: "boolean", effect: o, description: "Permits shortcut execution even when focused inside an editable input" }
  }, u = {
    "data-ashlar-key-for": { type: "string", effect: s, description: "Target element ID that this shortcut badge is displayed for" },
    "data-ashlar-key-modifier": { type: "string", description: "Platform modifier text representation override" },
    "data-ashlar-key-map": { type: "string", description: "Container modifier context alias for external shortcut badges" }
  }, m = /* @__PURE__ */ new Set();
  let p = null;
  function h() {
    p || (p = function(A) {
      if (A.defaultPrevented || A.isComposing || A.repeat) return;
      const S = Ii(A);
      if (!S) return;
      const C = ka(A.target), q = document.querySelectorAll("[" + t + "], [" + c + "]");
      let y = null, b = !1, E = !1;
      for (let T = 0; T < q.length; T++) {
        const L = q[T], k = L[e] || L[i];
        if (!k || !k.matches(S) || C && !k.allowsInput()) continue;
        const x = k.resolveTarget(), D = Ri(x);
        if (!(!D || !Ca(x, D))) {
          if (Di(A, x, D, S)) {
            E = !0;
            continue;
          }
          y ? b = !0 : y = { host: L, target: x, action: D };
        }
      }
      if (E || !y) return;
      b && j('[ashlar-key] Duplicate active shortcut "' + S + '"; first DOM match wins.');
      const w = {
        source: y.host,
        target: y.target,
        action: y.action,
        key: S,
        event: A
      };
      G(y.host, "ashlar-key:before-trigger", w).defaultPrevented || (A.preventDefault(), y.target[y.action](), I(y.host, "ashlar-key:trigger", w));
    }, document.addEventListener("keydown", p));
  }
  function f() {
    m.size > 0 || !p || (document.removeEventListener("keydown", p), p = null);
  }
  function v(A) {
    return this.dom = A, this.shortcuts = [], m.add(this), this.sync(), h(), this;
  }
  v.prototype.sync = function() {
    this.shortcuts = xi(this.dom.getAttribute(t));
  }, v.prototype.matches = function(A) {
    return this.shortcuts.indexOf(A) !== -1;
  }, v.prototype.allowsInput = function() {
    return this.dom.hasAttribute(a);
  }, v.prototype.resolveTarget = function() {
    const A = this.dom.getAttribute(n);
    return A ? g(A, n) : this.dom;
  }, v.prototype.destroy = function() {
    this.dom[e] && (m.delete(this), delete this.dom[e], f());
  };
  function l(A) {
    return this.dom = A, m.add(this), h(), this;
  }
  l.prototype._modifierContext = function() {
    return this.dom.closest("[" + d + "], [data-ashlar-key-map]");
  }, l.prototype.shortcut = function() {
    const A = this._modifierContext(), S = A && (A.getAttribute(d) || A.getAttribute("data-ashlar-key-map")) || "";
    return qi(S, this.dom.textContent);
  }, l.prototype.matches = function(A) {
    return this.shortcut() === A;
  }, l.prototype.allowsInput = function() {
    if (this.dom.hasAttribute(a)) return !0;
    const A = this._modifierContext();
    return !!(A && A.hasAttribute(a));
  }, l.prototype.resolveTarget = function() {
    return g(this.dom.getAttribute(c), c);
  }, l.prototype.destroy = function() {
    this.dom[i] && (m.delete(this), delete this.dom[i], f());
  };
  function g(A, S) {
    if (!A) return null;
    try {
      const C = document.querySelector(A) || document.getElementById(A);
      return C || j("[ashlar-key] Target not found for " + S + ' selector or ID "' + A + '".'), C;
    } catch {
      const q = document.getElementById(A);
      return q || (j("[ashlar-key] Invalid " + S + ' selector "' + A + '".'), null);
    }
  }
  z(t, e, v, "ashlar-key", {
    attributes: r
  }), z(c, i, l, "ashlar-key-for", {
    attributes: u
  });
})();
function Oi(t, e, n = 100) {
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
    o && c.call(o);
  }
  const a = {
    "data-ashlar-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current progress value" },
    "data-ashlar-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum progress scale value" }
  };
  function d(i) {
    return this.dom = i, this._parentObserver = null, c.call(this), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this._parentObserver && this._parentObserver.disconnect(), delete this.dom[e]);
  };
  function c() {
    const i = this.dom.getAttribute("data-ashlar-progress"), o = this.dom.parentElement, s = o ? o.getAttribute("data-ashlar-progress-max") : null, r = this.dom.getAttribute("data-ashlar-progress-max"), u = Oi(r, s, 100), m = Kr(i, u);
    this.dom.style.width = m.percentage + "%", this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(m.min)), this.dom.setAttribute("aria-valuemax", String(m.max)), this.dom.setAttribute("aria-valuenow", String(m.clampedValue)), I(this.dom, "ashlar-progress:change", {
      target: this.dom,
      value: m.value,
      max: m.max,
      percentage: m.percentage
    });
  }
  z(
    t,
    e,
    d,
    "ashlar-progress",
    {
      attributes: a
    }
  ), $t(["data-ashlar-progress-max"], function(i) {
    const o = i.querySelectorAll ? i.querySelectorAll(t) : [];
    for (let s = 0; s < o.length; s++) {
      const r = o[s][e];
      r && c.call(r);
    }
  });
})();
function Mi(t, e) {
  if (!Array.isArray(t) || !Array.isArray(e)) return t !== e;
  if (t.length !== e.length) return !0;
  for (let n = 0; n < t.length; n++)
    if (t[n] !== e[n]) return !0;
  return !1;
}
function Ni(t, e, n) {
  if (!e || typeof e != "object") return !0;
  const a = Object.keys(e);
  if (a.length === 0) return !0;
  for (let d = 0; d < a.length; d++) {
    const c = e[a[d]];
    let i = "";
    if (c.col !== null && c.col !== void 0 ? i = t[c.col] || "" : c.attr && n && typeof n.getAttribute == "function" && (i = n.getAttribute(c.attr) || ""), !Tn(i, c.values))
      return !1;
  }
  return !0;
}
function Xn(t, e, n, a) {
  if (a != null && !isNaN(a))
    return parseInt(a, 10);
  if (e && typeof e.getAttribute == "function") {
    const d = e.getAttribute("data-ashlar-filter-col");
    if (d !== null && !isNaN(parseInt(d, 10)))
      return parseInt(d, 10);
    if (typeof e.closest == "function") {
      const c = e.closest("th");
      if (c && typeof c.cellIndex == "number")
        return c.cellIndex;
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
    const d = t.querySelectorAll("thead th, tr:first-child th"), c = String(n).trim().toLowerCase();
    for (let i = 0; i < d.length; i++) {
      const o = d[i], s = o.getAttribute("data-ashlar-table-filter-col") || o.getAttribute("data-ashlar-filter-col") || o.getAttribute("data-ashlar-filter-key") || o.getAttribute("data-ashlar-table-col") || o.getAttribute("data-ashlar-col") || o.getAttribute("data-ashlar-field");
      if (s && s.trim().toLowerCase() === c)
        return typeof o.cellIndex == "number" ? o.cellIndex : i;
    }
    if (e) {
      const i = e.closest ? e.closest("[data-ashlar-popover], [id]") : null, o = i && i.id || e.id || null;
      if (o)
        for (let s = 0; s < d.length; s++) {
          const r = d[s];
          if (typeof r.querySelector == "function" && r.querySelector('[data-ashlar-popover-for="' + o + '"]'))
            return typeof r.cellIndex == "number" ? r.cellIndex : s;
        }
    }
    for (let i = 0; i < d.length; i++) {
      const o = d[i], r = Array.from(o.childNodes || []).filter((m) => m.nodeType === 3), u = (r.length > 0 ? r.map((m) => m.textContent.trim()).join(" ") : o.textContent || "").trim().toLowerCase();
      if (u && u === c)
        return typeof o.cellIndex == "number" ? o.cellIndex : i;
    }
  }
  return null;
}
function Fi(t) {
  if (!Array.isArray(t)) return { key: null, values: [] };
  let e = null;
  const n = [];
  for (let a = 0; a < t.length; a++) {
    const d = t[a];
    !e && d.key && (e = d.key), d.checked && !d.isReset && d.value && n.push(d.value);
  }
  return { key: e, values: n };
}
function Pi(t) {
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
  const t = "data-ashlar-filter", e = "ashlarFilter", n = "data-ashlar-filter-key", a = "data-ashlar-filter-value", d = "data-ashlar-filter-hide", c = "data-ashlar-filter-reset", i = "data-ashlar-filter-col", o = "data-ashlar-hash", s = "data-ashlar-query", r = "data-ashlar-filter-values", u = "data-ashlar-filter-target", m = /* @__PURE__ */ new WeakMap();
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const p = {
    "data-ashlar-filter": { prop: "targetId", type: "string", read: Q, fallback: null, effect: q, description: "Target table or list element ID to filter" },
    "data-ashlar-hash": { type: "string", effect: q, description: "URL hash routing key for filter state persistence" },
    "data-ashlar-query": { type: "string", effect: q, description: "URL query parameter name for filter state synchronization" },
    "data-ashlar-filter-values": { type: "string", effect: q, description: "Encoded active filter values" },
    "data-ashlar-filter-col": { type: "string", description: "Column name or index filter specifier" },
    "data-ashlar-filter-key": { type: "string", description: "Field key for filter matching" },
    "data-ashlar-filter-reset": { type: "trigger", description: "Filter reset button or option trigger" },
    "data-ashlar-filter-value": { type: "string", description: "Value to match for this filter input" },
    "data-ashlar-filter-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-filter-target": { type: "marker", description: "Marker on target container or table observed by ashlar-filter" }
  }, h = J(p);
  function f(y) {
    if (!y.hasAttribute(s)) return null;
    const b = y.getAttribute(s);
    if (b && b.trim() !== "") return b.trim();
    const E = y.getAttribute(i);
    if (E && isNaN(parseInt(E, 10))) return E.trim();
    const w = y.querySelector("[" + n + "]");
    if (w) {
      const _ = w.getAttribute(n);
      if (_ && _.trim() !== "") return _.trim();
    }
    return It(y, "filter");
  }
  function v(y) {
    return y.hasAttribute(c) || !y.getAttribute(a);
  }
  function l(y) {
    const b = y.dom.querySelectorAll("[" + n + "]"), E = [];
    for (let _ = 0; _ < b.length; _++) {
      const T = b[_];
      E.push({
        key: T.getAttribute(n),
        value: T.getAttribute(a) || "",
        checked: T.checked,
        isReset: v(T)
      });
    }
    const w = Fi(E);
    return { key: w.key, values: w.values, targetId: y.targetId };
  }
  function g(y, b, E) {
    const w = y.querySelectorAll("[" + n + "]"), _ = Array.isArray(E) && E.length > 0;
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      v(L) ? L.checked = !_ : _ && L.getAttribute(n) === b && E.indexOf(L.getAttribute(a)) !== -1 ? L.checked = !0 : L.checked = !1;
    }
  }
  function A(y) {
    this.dom = y, X(this, y, h);
    const b = y.getAttribute(i);
    this.colIndex = b !== null ? parseInt(b, 10) : null, this._lastSnapshot = null, this._destroyed = !1, this.nsKey = wt(y, "filter"), this.hashEnabled = !!this.nsKey, this.queryParam = f(y), this.queryEnabled = !!this.queryParam;
    const E = this, w = Ot(function() {
      E._destroyed || E._render();
    });
    this._queueRender = w;
    const _ = Ot(function() {
      !E._destroyed && !E._delegated && E._applyDomFilter();
    });
    this._delegated = !1, this._queueDomFilter = _;
    function T() {
      if (!E.targetId) return;
      const k = document.getElementById(E.targetId);
      k && !k.hasAttribute(u) && k.setAttribute(u, E.targetId);
    }
    this._ensureTargetMarked = T, T(), dt(function() {
      E._destroyed || T();
    }), this._attachHandlers(), this._onHashChange = function() {
      if (E._destroyed || !E.hashEnabled) return;
      const k = lt(E.nsKey), x = tn(k);
      x && x.key && x.values.length > 0 ? g(E.dom, x.key, x.values) : g(E.dom, null, []), E._render();
    }, this._onPopState = function() {
      if (E._destroyed || !E.queryEnabled) return;
      const k = Mt(E.queryParam), x = rn(k), D = E.dom.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
      g(E.dom, O, x), E._render();
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let L = !1;
    if (this.hashEnabled) {
      const k = lt(this.nsKey), x = tn(k);
      x && x.key && x.values.length > 0 && (g(y, x.key, x.values), dt(function() {
        E._destroyed || E._render();
      }), L = !0);
    } else if (this.queryEnabled) {
      const k = Mt(this.queryParam), x = rn(k);
      if (x.length > 0) {
        const D = y.querySelector("[" + n + "]"), O = D ? D.getAttribute(n) : E.queryParam;
        g(y, O, x), dt(function() {
          E._destroyed || E._render();
        }), L = !0;
      }
    }
    if (!L) {
      const k = Jn(y.getAttribute(r));
      if (k.length > 0) {
        const x = y.querySelector("[" + n + "]"), D = x ? x.getAttribute(n) : null;
        D && (g(y, D, k), dt(function() {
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
    this._onDomChange = function(b) {
      const E = b.target;
      if (!E || !E.hasAttribute || !E.hasAttribute(n)) return;
      const w = Array.from(y.dom.querySelectorAll("[" + n + "]"));
      if (v(E)) {
        for (let _ = 0; _ < w.length; _++)
          v(w[_]) || (w[_].checked = !1);
        E.checked = !0, y._queueRender();
        return;
      }
      if (E.checked) {
        for (let T = 0; T < w.length; T++)
          v(w[T]) && (w[T].checked = !1);
        let _ = !1;
        for (let T = 0; T < w.length; T++)
          if (v(w[T])) {
            _ = !0;
            break;
          }
        if (_) {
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
        let _ = !1;
        for (let T = 0; T < w.length; T++)
          if (!v(w[T]) && w[T].checked) {
            _ = !0;
            break;
          }
        if (!_)
          for (let T = 0; T < w.length; T++)
            v(w[T]) && (w[T].checked = !0);
      }
      y._queueRender();
    }, this.dom.addEventListener("change", this._onDomChange);
  }, A.prototype._render = function() {
    const y = this, b = l(this), E = this._lastSnapshot;
    if (!(!E || E.key !== b.key || Mi(E.values, b.values))) return;
    b.key === null || b.values.length;
    const _ = document.getElementById(y.targetId), T = {
      key: b.key,
      values: b.values.slice(),
      targetId: y.targetId
    };
    I(y.dom, "ashlar-filter:change", T);
    let L = !1;
    _ && _ !== y.dom && G(_, "ashlar-filter:change", T).defaultPrevented && (L = !0);
    const k = E && E.values.length > 0, x = b.values.length === 0;
    if (k && x) {
      const O = { targetId: y.targetId };
      I(y.dom, "ashlar-filter:reset", O), _ && _ !== y.dom && I(_, "ashlar-filter:reset", O);
    }
    this._lastSnapshot = { key: b.key, values: b.values.slice() };
    const D = Pi(b.values);
    if (D ? this.dom.setAttribute(r, D) : this.dom.removeAttribute(r), this.hashEnabled) {
      const O = Br(b.key, b.values);
      ft(this.nsKey, O);
    } else if (this.queryEnabled) {
      const O = Hr(b.values), F = this.queryParam || b.key;
      F && Ne(F, O);
    }
    this._delegated = L, !L && y._applyDomFilter(_);
  }, A.prototype._applyDomFilter = function(y) {
    const b = y || document.getElementById(this.targetId);
    if (!b) return;
    const E = l(this), w = E.key === null || E.values.length === 0, _ = b.tagName === "TABLE" ? b : b.querySelector ? b.querySelector("table") : null;
    if (_)
      this._filterTableRows(E, _);
    else {
      const T = b.children;
      for (let L = 0; L < T.length; L++) {
        const k = T[L], x = w ? null : k.getAttribute("data-" + E.key), D = !w && x !== null && !Tn(x, E.values), O = k.hasAttribute(d);
        D && !O ? k.setAttribute(d, "true") : !D && O && k.removeAttribute(d);
      }
    }
  };
  function S(y) {
    if (!y) return "";
    const b = y.querySelector ? y.querySelector("[data-ashlar-value]") : null;
    return vt(b || y);
  }
  function C(y) {
    return !!(!y || typeof y != "object" || y.tagName === "TEMPLATE" || typeof y.hasAttribute == "function" && (y.hasAttribute("data-ashlar-sort-exclude") || y.hasAttribute("data-ashlar-table-empty") || y.hasAttribute("hidden")) || y.classList && y.classList.contains("hidden") || y.style && y.style.display === "none");
  }
  A.prototype._filterTableRows = function(y, b) {
    if (!b) {
      const k = document.getElementById(this.targetId);
      if (!k || (b = k.tagName === "TABLE" ? k : k.querySelector ? k.querySelector("table") : null, !b)) return;
    }
    const E = Xn(b, this.dom, y.key, this.colIndex), w = y.key || this.dom.getAttribute("data-ashlar-filter-key") || (E !== null ? "col" + E : "attr-filter"), _ = y.values;
    m.has(b) || m.set(b, {});
    const T = m.get(b);
    w && _.length > 0 ? T[w] = {
      col: E,
      values: _.slice(),
      attr: "data-" + w
    } : w && delete T[w];
    const L = b.tBodies;
    for (let k = 0; k < L.length; k++) {
      const x = L[k].rows;
      for (let D = 0; D < x.length; D++) {
        const O = x[D];
        if (C(O)) continue;
        const F = {};
        for (let U = 0; U < O.cells.length; U++)
          F[U] = S(O.cells[U]);
        const P = !Ni(F, T, O), H = O.hasAttribute(d);
        P && !H ? O.setAttribute(d, "true") : !P && H && O.removeAttribute(d);
      }
    }
  }, A.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._destroyed = !0;
    const y = document.getElementById(this.targetId);
    if (y) {
      const b = y.tagName === "TABLE" ? y : y.querySelector ? y.querySelector("table") : null;
      if (b && m.has(b)) {
        const E = m.get(b), w = Xn(b, this.dom, this.dom.getAttribute("data-ashlar-filter-key"), this.colIndex), _ = this.dom.getAttribute("data-ashlar-filter-key") || (w !== null ? "col" + w : this.colIndex !== null ? "col" + this.colIndex : null);
        _ && E[_] && (delete E[_], this._filterTableRows({ key: null, values: [] }, b)), Object.keys(E).length === 0 && m.delete(b);
      }
      this.targetId && document.querySelectorAll("[" + t + '="' + this.targetId + '"]').length <= 1 && y.removeAttribute(u);
    }
    this._onDomChange && (this.dom.removeEventListener("change", this._onDomChange), delete this._onDomChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e];
  };
  function q(y, b) {
    const E = y[e];
    if (!(!E || E._destroyed))
      if (b === o)
        E.hashEnabled && E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = wt(y, "filter"), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      else if (b === s)
        E.queryEnabled && E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = f(y), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      else if (b === r) {
        const w = Jn(y.getAttribute(r)), _ = y.querySelector("[" + n + "]"), T = _ ? _.getAttribute(n) : null;
        T && (g(y, T, w), E._render());
      } else b === t && (E.targetId = y.getAttribute(t) || null, E._ensureTargetMarked(), E._render());
  }
  z(t, e, A, "ashlar-filter", {
    attributes: p,
    subtreeQuery: "[" + t + "], [" + u + "]",
    onSubtreeChange: function(y, b) {
      if (b.addedNodes.length === 0 && b.removedNodes.length === 0) return;
      let E = null, w = null;
      if (y.hasAttribute(u) ? (w = y, E = y.getAttribute(u) || y.id) : y.hasAttribute(t) && (E = y.getAttribute(t), w = E ? document.getElementById(E) : null), !E || !w) return;
      const _ = document.querySelectorAll("[" + t + '="' + E + '"]');
      for (let T = 0; T < _.length; T++) {
        const L = _[T][e];
        L && !L._destroyed && !L._delegated && l(L).values.length > 0 && L._queueDomFilter();
      }
    },
    persist: {
      attr: r,
      hashActive: function(y) {
        return !!wt(y, "filter") || !!f(y);
      }
    }
  });
})();
(function() {
  const t = "data-ashlar-search", e = "ashlarSearch", n = "data-ashlar-search-for", a = "ashlarSearchControl", d = "data-ashlar-search-items", c = "data-ashlar-search-fields", i = "data-ashlar-search-exclude", o = "data-ashlar-search-hide", s = "data-ashlar-hash", r = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const u = {
    "data-ashlar-search": { type: "string", effect: q, description: "Active search query term on target element or container" },
    "data-ashlar-hash": { type: "string", effect: q, description: "URL hash routing key for search state persistence" },
    "data-ashlar-query": { type: "string", effect: q, description: "URL query parameter name for search query state synchronization" },
    "data-ashlar-search-for": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID that this input controls" },
    "data-ashlar-search-fields": { type: "list", description: "Comma-separated field names to include in client search" },
    "data-ashlar-search-items": { type: "string", description: "CSS selector matching searchable child items" },
    "data-ashlar-search-exclude": { type: "string", description: "CSS selector matching child items to exclude from search" },
    "data-ashlar-search-hide": { type: "enum", values: ["collapse", "none"], fallback: "collapse", description: "CSS hiding strategy for non-matching rows" },
    "data-ashlar-search-clear-for": { type: "trigger", description: "Click trigger to clear search input for target" }
  }, m = J(u);
  function p(y) {
    const b = wt(y, "search");
    if (b) return b;
    if (y.id) {
      const E = document.querySelector("[" + n + '="' + y.id + '"]');
      if (E) {
        const w = wt(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function h(y) {
    const b = It(y, "search");
    if (b) return b;
    if (y.id) {
      const E = document.querySelector("[" + n + '="' + y.id + '"]');
      if (E) {
        const w = It(E, "search");
        if (w) return w;
      }
    }
    return null;
  }
  function f(y) {
    return y.matches("input, textarea") ? y : y.querySelector("input, textarea");
  }
  function v(y, b) {
    const E = y.childNodes;
    for (let w = 0; w < E.length; w++) {
      const _ = E[w];
      if (_.nodeType === 3) {
        b.push(_.nodeValue);
        continue;
      }
      _.nodeType === 1 && (_.hasAttribute(i) || v(_, b));
    }
  }
  function l(y) {
    if (y._ashlarSearchText !== void 0) return y._ashlarSearchText;
    const b = [];
    v(y, b);
    const E = Ya(b);
    return y._ashlarSearchText = E, E;
  }
  function g(y, b) {
    if (!y.id) return;
    const E = document.querySelectorAll("[" + n + '="' + y.id + '"]');
    for (const w of E) {
      const _ = f(w);
      _ && _.value !== b && (_.value = b);
    }
  }
  function A(y) {
    this.dom = y, this.term = y.getAttribute(t) || "", this._destroyed = !1, this._delegated = !1;
    const b = this;
    return this.nsKey = p(y), this.hashEnabled = !!this.nsKey, this.queryParam = h(y), this.queryEnabled = !!this.queryParam, this._queueDomFilter = Ot(function() {
      !b._destroyed && !b._delegated && b._applyDomFilter();
    }), this._onHashChange = function() {
      if (b._destroyed || !b.hashEnabled) return;
      const E = lt(b.nsKey), w = b.dom.getAttribute(t) || "";
      E !== null && E !== w ? b.dom.setAttribute(t, E) : E === null && w !== "" && b.dom.setAttribute(t, "");
    }, this._onPopState = function() {
      if (b._destroyed || !b.queryEnabled) return;
      const E = Mt(b.queryParam) || "", w = b.dom.getAttribute(t) || "";
      E !== w && b.dom.setAttribute(t, E);
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState), dt(function() {
      if (!b._destroyed) {
        if (b.hashEnabled) {
          const E = lt(b.nsKey);
          if (E !== null && E !== b.term) {
            b.term = E, b.dom.setAttribute(t, E), g(b.dom, E), b._apply();
            return;
          }
        } else if (b.queryEnabled) {
          const E = Mt(b.queryParam);
          if (E !== null && E !== b.term) {
            b.term = E, b.dom.setAttribute(t, E), g(b.dom, E), b._apply();
            return;
          }
        }
        Zt(b.term) && (g(b.dom, b.term), b._apply());
      }
    }), this;
  }
  A.prototype._apply = function() {
    const y = this.dom, b = Zt(this.term), E = sn(b);
    this.hashEnabled ? ft(this.nsKey, this.term ? this.term : null) : this.queryEnabled && Ne(this.queryParam, this.term ? this.term : null);
    const w = Ja(y.getAttribute(c)), _ = G(y, "ashlar-search:change", {
      term: b,
      tokens: E,
      targetId: y.id,
      fields: w
    });
    this._delegated = _.defaultPrevented, !_.defaultPrevented && this._applyDomFilter(E);
  }, A.prototype._applyDomFilter = function(y) {
    const b = this.dom, E = y !== void 0 ? y : sn(Zt(this.term)), w = b.getAttribute(d), _ = w ? b.querySelectorAll(w) : b.children;
    for (let T = 0; T < _.length; T++) {
      const L = _[T];
      if (L.hasAttribute(i)) {
        L.hasAttribute(o) && L.removeAttribute(o);
        continue;
      }
      const k = E.length > 0 && !jr(l(L), E), x = L.hasAttribute(o);
      k && !x ? L.setAttribute(o, "true") : !k && x && L.removeAttribute(o);
    }
  }, A.prototype.destroy = function() {
    this.dom[e] && (this._destroyed = !0, this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function S(y) {
    if (this.dom = y, X(this, y, m), this.input = f(y), this._attachHandler(), this.input && this.input.value.trim()) {
      const b = this;
      dt(function() {
        const E = document.getElementById(b.targetId);
        E && ((E.getAttribute(t) || "").trim() || b._write(b.input.value));
      });
    }
    return this;
  }
  S.prototype._write = function(y) {
    const b = document.getElementById(this.targetId);
    b && b.getAttribute(t) !== y && b.setAttribute(t, y);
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
    const b = y.getAttribute("data-ashlar-search-clear-for");
    if (b) {
      const L = document.getElementById(b), k = document.querySelector("[" + n + '="' + b + '"]'), x = k ? f(k) : null;
      return { target: L, input: x };
    }
    const E = y.closest("[" + t + "]");
    if (E) {
      const L = E.id ? document.querySelector("[" + n + '="' + E.id + '"]') : null, k = L ? f(L) : null;
      return { target: E, input: k };
    }
    const w = y.closest("[data-ashlar-table-source], [data-ashlar-list-source]");
    if (w) {
      const L = w.getAttribute("data-ashlar-table-source") || w.getAttribute("data-ashlar-list-source"), k = L ? document.getElementById(L) : null;
      if (k && k.hasAttribute(t)) {
        const x = document.querySelector("[" + n + '="' + L + '"]'), D = x ? f(x) : null;
        return { target: k, input: D };
      }
    }
    const _ = y.closest("[" + n + "]");
    if (_) {
      const L = _.getAttribute(n), k = L ? document.getElementById(L) : null, x = f(_);
      return { target: k, input: x };
    }
    const T = y.parentElement;
    if (T) {
      const L = T.querySelector("[" + n + "]");
      if (L) {
        const k = L.getAttribute(n), x = k ? document.getElementById(k) : null, D = f(L);
        return { target: x, input: D };
      }
    }
    return { target: null, input: null };
  }
  document.addEventListener("click", function(y) {
    const b = y.target.closest("[data-ashlar-search-clear], [data-ashlar-search-clear-for]");
    if (!b) return;
    const E = C(b);
    !E.target && !E.input || (y.preventDefault(), E.input && (E.input.value = "", E.input.focus()), E.target && E.target.setAttribute(t, ""));
  });
  function q(y, b) {
    const E = y[e];
    if (!E || E._destroyed) return;
    if (b === s) {
      E._onHashChange && window.removeEventListener("hashchange", E._onHashChange), E.nsKey = p(y), E.hashEnabled = !!E.nsKey, E.hashEnabled && window.addEventListener("hashchange", E._onHashChange);
      return;
    }
    if (b === r) {
      E._onPopState && window.removeEventListener("popstate", E._onPopState), E.queryParam = h(y), E.queryEnabled = !!E.queryParam, E.queryEnabled && window.addEventListener("popstate", E._onPopState);
      return;
    }
    const w = y.getAttribute(t) || "";
    w !== E.term && (E.term = w, g(y, w), E._apply());
  }
  z(t, e, A, "ashlar-search", {
    attributes: u,
    onSubtreeChange: function(y, b) {
      const E = b.target;
      E && E._ashlarSearchText !== void 0 && delete E._ashlarSearchText, E && E.parentElement && E.parentElement._ashlarSearchText !== void 0 && delete E.parentElement._ashlarSearchText;
      const w = y[e];
      if (w && !w._destroyed && !w._delegated && Zt(w.term) && (b.addedNodes.length > 0 || b.removedNodes.length > 0)) {
        for (let _ = 0; _ < b.addedNodes.length; _++) {
          const T = b.addedNodes[_];
          T._ashlarSearchText !== void 0 && delete T._ashlarSearchText;
        }
        w._queueDomFilter();
      }
    },
    persist: {
      attr: t,
      hashActive: function(y) {
        return !!p(y) || !!h(y);
      }
    }
  }), z(n, a, S, "ashlar-search-control");
})();
function Tt(t) {
  const e = String(t || "").trim().toLowerCase();
  return e === "asc" || e === "ascending" ? "asc" : e === "desc" || e === "descending" ? "desc" : "none";
}
function Bi(t) {
  const e = Tt(t);
  return e === "asc" ? "ascending" : e === "desc" ? "descending" : "none";
}
function Ui(t, e) {
  return !t || !e ? !1 : t.field !== null && t.field !== void 0 && e.field !== null && e.field !== void 0 ? t.field === e.field : t.column !== null && t.column !== void 0 && e.column !== null && e.column !== void 0 ? String(t.column) === String(e.column) : !1;
}
function Hi(t, e, n, a) {
  const d = Tt(t);
  if (d === "none") return () => 0;
  const c = d === "desc" ? -1 : 1, i = typeof a == "function" ? a : (o) => o;
  return function(o, s) {
    const r = i(o), u = i(s);
    return Me(r, u, e, n) * c;
  };
}
function We(t) {
  return !!(!t || typeof t != "object" || t.nodeType !== 1 || t.tagName === "TEMPLATE" || typeof t.hasAttribute == "function" && (t.hasAttribute("data-ashlar-sort-exclude") || t.hasAttribute("data-ashlar-table-empty") || t.hasAttribute("hidden")) || t.classList && t.classList.contains("hidden") || t.style && t.style.display === "none");
}
function zi(t, e) {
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
  const t = "data-ashlar-sort", e = "ashlarSort", n = "data-ashlar-sort-field", a = "data-ashlar-sort-state", d = "data-ashlar-sort-dir", c = "data-ashlar-hash", i = "data-ashlar-query";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function o(f, v) {
    return f.getAttribute(v) || null;
  }
  const s = {
    "data-ashlar-sort": { prop: "targetId", type: "string", read: Q, fallback: null, description: "Target table or list element ID to sort" },
    "data-ashlar-sort-field": { prop: "field", type: "string", read: o, effect: h, description: "Field name or column key to sort by" },
    "data-ashlar-sort-dir": { type: "enum", values: ["asc", "desc"], fallback: "asc", description: "Default or requested sort direction" },
    "data-ashlar-sort-items": { prop: "itemsSelector", type: "string", read: o, description: "CSS selector matching sortable child items" },
    "data-ashlar-sort-state": { type: "enum", values: ["asc", "desc", "none"], fallback: "none", effect: h, description: "Active sort state applied to column or control" },
    "data-ashlar-hash": { type: "string", effect: h, description: "URL hash routing key for sort state persistence" },
    "data-ashlar-query": { type: "string", effect: h, description: "URL query parameter name for sort state persistence" }
  }, r = J(s), u = /* @__PURE__ */ new WeakMap();
  function m(f, v, l) {
    if (v) {
      const g = f.querySelector('[data-ashlar-field="' + v + '"]');
      return g ? vt(g) : "";
    }
    return l != null && f.cells && f.cells[l] ? vt(f.cells[l]) : vt(f);
  }
  function p(f) {
    this.dom = f, X(this, f, r);
    const v = f.closest("th");
    this.column = !this.field && v ? v.cellIndex : null, this._state = Tt(f.getAttribute(a)), f.hasAttribute(a) || f.setAttribute(a, this._state), this._destroyed = !1, this.nsKey = wt(f, "sort"), this.hashEnabled = !!this.nsKey, this.queryParam = It(f, "sort"), this.queryEnabled = !!this.queryParam;
    const l = this;
    this._onClick = function(A) {
      const S = A.target.closest("[" + d + "]");
      if (!S) return;
      const C = Tt(S.getAttribute(d));
      l._apply(C);
    }, f.addEventListener("click", this._onClick), this._onSortChange = function(A) {
      if (l._destroyed || !A.detail) return;
      const S = l._resolveTarget();
      if (!(S && (A.target === S || S.contains(A.target)) || A.detail.targetId && A.detail.targetId === l.targetId)) return;
      if (Ui(
        { field: l.field, column: l.column },
        { field: A.detail.field, column: A.detail.column }
      )) {
        const y = Tt(A.detail.direction);
        y && f.getAttribute(a) !== y && (l._state = y, f.setAttribute(a, y), l._updateAriaSort(y));
        return;
      }
      f.getAttribute(a) !== "none" && (l._state = "none", f.setAttribute(a, "none"), l._updateAriaSort("none"));
    }, document.addEventListener("ashlar-sort:change", this._onSortChange), this._onHashChange = function() {
      if (l._destroyed || !l.hashEnabled) return;
      const A = lt(l.nsKey), S = Ze(A);
      if (S)
        l.field !== null && S.fieldOrColumn === l.field || l.column !== null && String(l.column) === S.fieldOrColumn ? l._state !== S.direction && l._apply(S.direction, !0) : l._state !== "none" && (l._state = "none", f.setAttribute(a, "none"), l._updateAriaSort("none"));
      else if (l._state !== "none") {
        l._state = "none", f.setAttribute(a, "none"), l._updateAriaSort("none");
        const C = l._resolveTarget();
        C && (G(C, "ashlar-sort:change", {
          field: l.field,
          column: l.column,
          direction: "none",
          targetId: l.targetId
        }).defaultPrevented || l._defaultSort(C, "none"));
      }
    }, this._onPopState = function() {
      if (l._destroyed || !l.queryEnabled) return;
      const A = Mt(l.queryParam), S = en(), C = nn(A, S);
      if (C)
        l.field !== null && C.fieldOrColumn === l.field || l.column !== null && String(l.column) === C.fieldOrColumn ? l._state !== C.direction && l._apply(C.direction, !0) : l._state !== "none" && (l._state = "none", f.setAttribute(a, "none"), l._updateAriaSort("none"));
      else if (l._state !== "none") {
        l._state = "none", f.setAttribute(a, "none"), l._updateAriaSort("none");
        const q = l._resolveTarget();
        q && (G(q, "ashlar-sort:change", {
          field: l.field,
          column: l.column,
          direction: "none",
          targetId: l.targetId
        }).defaultPrevented || l._defaultSort(q, "none"));
      }
    }, this.hashEnabled && window.addEventListener("hashchange", this._onHashChange), this.queryEnabled && window.addEventListener("popstate", this._onPopState);
    let g = !1;
    if (this.hashEnabled) {
      const A = lt(this.nsKey), S = Ze(A);
      S && ((l.field !== null && S.fieldOrColumn === l.field || l.column !== null && String(l.column) === S.fieldOrColumn) && dt(function() {
        l._destroyed || l._apply(S.direction, !0);
      }), g = !0);
    } else if (this.queryEnabled) {
      const A = Mt(this.queryParam), S = en(), C = nn(A, S);
      C && ((l.field !== null && C.fieldOrColumn === l.field || l.column !== null && String(l.column) === C.fieldOrColumn) && dt(function() {
        l._destroyed || l._apply(C.direction, !0);
      }), g = !0);
    }
    if (!g) {
      const A = Tt(f.getAttribute(a));
      A && A !== "none" && dt(function() {
        l._destroyed || l._apply(A, !0);
      });
    }
    return this;
  }
  p.prototype._resolveTarget = function() {
    return document.getElementById(this.targetId);
  }, p.prototype._updateAriaSort = function(f) {
    const v = this.dom.closest("th");
    v && v.setAttribute("aria-sort", Bi(f));
  }, p.prototype._apply = function(f, v) {
    if (this._destroyed) return;
    if (!this.field && this.column === null) {
      const C = this.dom.closest("th");
      C && C.cellIndex !== void 0 && (this.column = C.cellIndex);
    }
    const l = Tt(f);
    this._state = l, this.dom.getAttribute(a) !== l && this.dom.setAttribute(a, l), this._updateAriaSort(l);
    const g = this._resolveTarget();
    if (!g) return;
    const A = {
      field: this.field,
      column: this.column,
      direction: l,
      targetId: this.targetId
    };
    if (!v) {
      if (this.hashEnabled) {
        const C = Pr(this.field !== null ? this.field : this.column, l);
        ft(this.nsKey, C);
      } else if (this.queryEnabled) {
        const C = Ur(this.field !== null ? this.field : this.column, l);
        Ne(this.queryParam, C);
      }
    }
    G(g, "ashlar-sort:change", A).defaultPrevented || this._defaultSort(g, l);
  }, p.prototype._defaultSort = function(f, v) {
    const l = zi(f, this.itemsSelector);
    if (!l.length) return;
    const g = l[0].parentNode, A = l.filter(function(C) {
      return !We(C);
    });
    if (!A.length) return;
    u.has(f) || u.set(f, A.slice());
    let S;
    if (v === "none") {
      const C = u.get(f) || A;
      u.delete(f), S = C.filter(function(q) {
        return q.parentNode === g && !We(q);
      });
    } else {
      const C = this.field, q = this.column, y = A.map(function(_) {
        return { el: _, val: m(_, C, q) };
      }), b = Oe(y.map(function(_) {
        return _.val;
      })), E = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base", numeric: !0 }) : null, w = Hi(v, b, E, function(_) {
        return _.val;
      });
      y.sort(w), S = y.map(function(_) {
        return _.el;
      });
    }
    Rr(function() {
      const C = document.createDocumentFragment();
      let q = 0;
      for (let y = 0; y < l.length; y++) {
        const b = l[y];
        We(b) ? C.appendChild(b) : q < S.length && C.appendChild(S[q++]);
      }
      g.appendChild(C);
    });
  }, p.prototype.destroy = function() {
    this._destroyed || (this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), document.removeEventListener("ashlar-sort:change", this._onSortChange), this.hashEnabled && this._onHashChange && window.removeEventListener("hashchange", this._onHashChange), this.queryEnabled && this._onPopState && window.removeEventListener("popstate", this._onPopState), delete this.dom[e]);
  };
  function h(f, v) {
    const l = f[e];
    if (!(!l || l._destroyed))
      if (v === n) {
        const g = f.closest("th");
        l.column = !l.field && g ? g.cellIndex : null;
      } else if (v === a) {
        const g = Tt(f.getAttribute(a));
        g !== l._state && l._apply(g);
      } else v === c ? (l.hashEnabled && l._onHashChange && window.removeEventListener("hashchange", l._onHashChange), l.nsKey = wt(f, "sort"), l.hashEnabled = !!l.nsKey, l.hashEnabled && window.addEventListener("hashchange", l._onHashChange)) : v === i && (l.queryEnabled && l._onPopState && window.removeEventListener("popstate", l._onPopState), l.queryParam = It(f, "sort"), l.queryEnabled = !!l.queryParam, l.queryEnabled && window.addEventListener("popstate", l._onPopState));
  }
  z(t, e, p, "ashlar-sort", {
    attributes: s,
    persist: {
      attr: a,
      hashActive: function(f) {
        return !!wt(f, "sort") || !!It(f, "sort");
      }
    }
  });
})();
function Ki(t, e) {
  const n = Array.isArray(t) ? t.length : 0, a = e instanceof Set ? e : new Set(e || []);
  let d = 0;
  if (Array.isArray(t))
    for (let o = 0; o < t.length; o++)
      a.has(t[o]) && d++;
  else
    d = a.size;
  const c = n > 0 && d === n, i = d > 0 && d < n;
  return { totalCount: n, selectedCount: d, isAllSelected: c, isIndeterminate: i };
}
function Yn(t, e, n) {
  const a = new Set(t);
  return e == null || ((n !== void 0 ? n : !a.has(e)) ? a.add(e) : a.delete(e)), a;
}
function Ve(t, e, n) {
  const a = new Set(t);
  if (!Array.isArray(e)) return a;
  if (n)
    for (let d = 0; d < e.length; d++)
      e[d] != null && a.add(e[d]);
  else
    for (let d = 0; d < e.length; d++)
      a.delete(e[d]);
  return a;
}
const Zn = {};
(function() {
  const t = "data-ashlar-table", e = "ashlarTable";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function i(w) {
    var _;
    (_ = w[e]) == null || _._syncSource();
  }
  function o(w) {
    const _ = w[e];
    _ && (_._selectable ? _._enableSelection() : _._disableSelection());
  }
  function s(w) {
    const _ = w[e];
    if (!_ || !_.isDataDriven || w.getAttribute("data-ashlar-table-source") !== _._boundSource) return;
    const T = w.hasAttribute("data-ashlar-table-window");
    T && !_._windowed ? (clearTimeout(_._initialRequestTimer), _._queryGen++, _._data = [], _._filteredData = [], _._hasInitialSeed = !1, _._enterWindowedMode(), _._kickWindowInitial()) : !T && _._windowed ? (clearTimeout(_._initialRequestTimer), _._exitWindowedMode()) : T && _._cache.configure({ windowSize: _._windowSize });
  }
  function r(w) {
    const _ = w[e];
    !_ || !_._windowed || _._cache.configure({ pageSize: _._windowPage });
  }
  function u(w) {
    const _ = w[e];
    !_ || !_._windowed || _._cache.configure({ threshold: _._windowThreshold });
  }
  function m(w) {
    const _ = w[e];
    !_ || !_._windowed || !(_._declaredTotal >= 0) || _._cache.setGrandTotal(_._declaredTotal);
  }
  const p = {
    "data-ashlar-table": { prop: "name", type: "string", read: Q, fallback: "", description: "Table instance name or identifier" },
    "data-ashlar-table-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-table-selectable": { prop: "_selectable", type: "boolean", read: kt, effect: o, description: "Enables row selection check controls" },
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
    "data-ashlar-table-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: m, description: "Declared unfiltered grand total for a windowed table" }
  }, h = J(p), f = /* @__PURE__ */ Object.create(null);
  function v(w) {
    if (typeof Intl > "u") return null;
    const _ = Z(w) || "";
    return f[_] ?? (f[_] = new Intl.Collator(_ || void 0, { sensitivity: "base" }));
  }
  function l(w, _) {
    if (!w) return;
    if (_ == null || isNaN(_)) {
      w.removeAttribute("data-ashlar-value"), "value" in w && w.tagName === "DATA" && (w.value = ""), w.ashlarNumber ? w.ashlarNumber.value = NaN : w.textContent = "";
      return;
    }
    const T = String(_);
    w.setAttribute("data-ashlar-value", T), "value" in w && w.tagName === "DATA" && (w.value = T), w.ashlarNumber ? w.ashlarNumber.value = _ : w.textContent = T;
  }
  function g(w, _, T) {
    if (T === null) {
      if (!w.hasAttribute(_)) return;
      w.removeAttribute(_);
    } else {
      if (w.getAttribute(_) === T) return;
      w.setAttribute(_, T);
    }
    _ === "value" && "value" in w && (w.value = T === null ? "" : T);
  }
  function A(w) {
    return w.id == null ? null : String(w.id);
  }
  function S(w) {
    const _ = [];
    for (let T = w.firstElementChild; T; T = T.nextElementSibling)
      T._ashlarBindings && T._ashlarRecord && _.push(T);
    return _;
  }
  function C(w) {
    const _ = Wt();
    for (let T = 0; T < w.length; T++) {
      const L = w[T];
      L.style.display !== "none" && _.add(A(L._ashlarRecord), L);
    }
    return _;
  }
  function q(w) {
    const _ = Wt(), T = /* @__PURE__ */ new Map();
    for (let L = w.firstElementChild; L; L = L.nextElementSibling)
      L._ashlarHtml !== void 0 && (L._ashlarHtmlKey !== null ? _.add(L._ashlarHtmlKey, L) : L._ashlarRecord && T.set(L._ashlarRecord, L));
    return { keyed: _, unkeyed: T };
  }
  function y(w) {
    const _ = document.createElement("tbody");
    return _.innerHTML = w.html, _.firstElementChild;
  }
  function b(w) {
    const _ = document.createElement("tr");
    _.className = "ashlar-table__spacer", _.setAttribute("aria-hidden", "true");
    const T = document.createElement("td");
    return T.setAttribute("colspan", w), T.style.padding = "0", T.style.border = "none", _.appendChild(T), _;
  }
  function E(w) {
    this.dom = w, this._authoredVisibility = /* @__PURE__ */ new Map(), X(this, w, h), this.table = w.querySelector("table"), this.tbody = w.querySelector("[data-ashlar-table-body]") || w.querySelector("tbody"), this.thead = w.querySelector("thead");
    const _ = this.thead ? this.thead.querySelector("tr:last-child") : null;
    this.ths = _ ? Array.from(_.querySelectorAll("th")) : [], this._totalSpan = w.querySelector("[data-ashlar-table-total]"), this._filteredSpan = w.querySelector("[data-ashlar-table-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== w ? this._filteredSpan.parentElement : null), this._selectedSpan = w.querySelector("[data-ashlar-table-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== w ? this._selectedSpan.parentElement : null), this._loadingIndicator = w.querySelector("[data-ashlar-table-loading]"), this._loadingIndicator && ot(this._authoredVisibility, this._loadingIndicator, !0), this._boundSource = w.getAttribute("data-ashlar-table-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._data = [], this._filteredData = [], this._searchTerm = "", this._sortCol = -1, this._sortDir = null, this._columnFilters = {}, this.selectedIds = /* @__PURE__ */ new Set(), this._virtual = !1, this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this._vResized = !1, this._vTop = 0, this._scroll = null, this._colgroup = null, this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const T = this;
    return this._onSetSearch = function(L) {
      const k = (L.detail && L.detail.query != null ? L.detail.query : L.detail && L.detail.term != null ? L.detail.term : "").trim();
      if (T.isDataDriven)
        T.currentSearch = k, I(w, "ashlar-table:search", {
          table: T.name,
          query: T.currentSearch
        }), T._requestData();
      else {
        const x = k.toLowerCase();
        if (x === T._searchTerm) return;
        T._searchTerm = x, T._applyFilterAndSort(), T._vStart = -1, T._vEnd = -1, T._render(), T._updateFooter(), I(w, "ashlar-table:filter", {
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
      T._selectableActive && (T.selectedIds = Ve(T.selectedIds, Array.from(T.selectedIds), !1), T.selectedCount = 0, T._restoreSelection(), T._updateFooter(), I(w, "ashlar-table:select", { table: T.name, selectedIds: T.selectedIds, count: 0 }));
    }, w.addEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredRows = this.tbody ? Array.from(this.tbody.rows) : []), this._bindSourceMode(!0), this;
  }
  E.prototype._bindSourceMode = function(w) {
    const _ = this, T = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, T.hasAttribute("data-ashlar-table-window") && this._enterWindowedMode(), this._onSetData = function(L) {
      const k = L.detail || {};
      if (T.getAttribute("data-ashlar-table-source") !== _._boundSource || Kt(_, k)) return;
      const x = k.data || [], D = k.total != null ? k.total : x.length;
      if (_._hasInitialSeed && !_.isLoaded && x.length === 0 && D === 0)
        return;
      const O = typeof k.search == "string" ? k.search : _.currentSearch;
      if (_._windowed) {
        _._cache.ingest(k) && (_._resultSearch = O, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), _._loadingIndicator && ot(_._authoredVisibility, _._loadingIndicator, !0));
        return;
      }
      _._resultSearch = O, _._data = x, _._lastTotal = D, _._lastFiltered = k.filtered != null ? k.filtered : _._data.length, _.totalCount = _._lastTotal, _.visibleCount = _._lastFiltered, _.isLoaded = !0, _._initialLoaded = !0, _._hasInitialSeed = !1, T.classList.remove("ashlar-table--loading"), T.setAttribute("aria-busy", "false"), _._loadingIndicator && ot(_._authoredVisibility, _._loadingIndicator, !0), _._vStart = -1, _._vEnd = -1, _._applyFilterAndSort(), _._render(), _._updateFooter(), I(T, "ashlar-table:rendered", {
        table: _.name,
        total: _.totalCount,
        visible: _.visibleCount
      });
    }, T.addEventListener("ashlar-table:set-data", this._onSetData), this._onSetLoading = function(L) {
      if (T.getAttribute("data-ashlar-table-source") !== _._boundSource || Kt(_, L.detail)) return;
      const k = !!(L.detail && L.detail.loading);
      k && _._windowed && _._initialLoaded || (T.classList.toggle("ashlar-table--loading", k), T.setAttribute("aria-busy", k ? "true" : "false"), k && !_._initialLoaded && (_.isLoaded = !1, _._showLoadingState()), _._loadingIndicator && ot(_._authoredVisibility, _._loadingIndicator, !(k && _._initialLoaded)));
    }, T.addEventListener("ashlar-table:set-loading", this._onSetLoading), this._onRequestRevalidate = function() {
      _._windowed && _._cache.revalidate();
    }, T.addEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this._onPageFailed = function(L) {
      T.getAttribute("data-ashlar-table-source") !== _._boundSource || Kt(_, L.detail) || _._windowed && _._cache.release(L.detail && L.detail.offset);
    }, T.addEventListener("ashlar-table:page-failed", this._onPageFailed), this._onRequestInvalidate = function() {
      _._windowed && _._requestData();
    }, T.addEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this._onSort = function(L) {
      !L.detail || L.detail.field == null || (L.preventDefault(), _.currentSort = L.detail.direction === "none" ? null : { field: L.detail.field, direction: L.detail.direction }, _._requestData());
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onRowClick = function(L) {
      if (L.target.closest("[data-ashlar-table-row-select]") || L.target.closest("[data-ashlar-table-row-action]") || L.target.closest("a") || L.target.closest("button") || L.ctrlKey || L.metaKey || L.button === 1) return;
      const k = L.target.closest("[data-ashlar-table-row]");
      if (!k) return;
      const x = k.getAttribute("data-ashlar-table-row-id"), D = k._ashlarRecord || {};
      I(T, "ashlar-table:row-click", {
        table: _.name,
        id: x,
        record: D
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowClick), this._onRowAction = function(L) {
      const k = L.target.closest("[data-ashlar-table-row-action]");
      if (!k) return;
      const x = k.closest("[data-ashlar-table-row]");
      if (!x) return;
      const D = k.getAttribute("data-ashlar-table-row-action"), O = x.getAttribute("data-ashlar-table-row-id"), F = x._ashlarRecord || {};
      I(T, "ashlar-table:row-action", {
        table: _.name,
        id: O,
        action: D,
        record: F
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onRowAction), w && this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : (this._showLoadingState(), T.setAttribute("aria-busy", "true")), this._initialRequestTimer = setTimeout(function() {
      if (!(!_.dom[e] || !document.contains(_.dom) || T.getAttribute("data-ashlar-table-source") !== _._boundSource)) {
        if (_._windowed) {
          _._kickWindowInitial();
          return;
        }
        I(T, "ashlar-table:request-data", {
          queryGen: _._queryGen,
          table: _.name,
          sort: _.currentSort,
          filters: _.currentFilters,
          search: _.currentSearch
        });
      }
    }, 0)) : (this._emptyTbodyObserver = null, this.tbody && this.tbody.rows.length > 0 ? this._parseRows() : this.tbody && (this._emptyTbodyObserver = new MutationObserver(function() {
      _.tbody.rows.length > 0 && (_._emptyTbodyObserver.disconnect(), _._emptyTbodyObserver = null, _._parseRows());
    }), this._emptyTbodyObserver.observe(this.tbody, { childList: !0 })), this._onSort = function(L) {
      if (!L.detail || L.detail.column == null && L.detail.field == null) return;
      L.preventDefault();
      const k = L.detail.direction === "none" ? null : L.detail.direction;
      let x = L.detail.column;
      if (x == null && L.detail.field != null) {
        for (let D = 0; D < _.ths.length; D++)
          if (_.ths[D].getAttribute("data-ashlar-table-col") === L.detail.field) {
            x = D;
            break;
          }
      }
      _._sortCol = k === null || x == null ? -1 : x, _._sortDir = k, _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), I(T, "ashlar-table:sorted", {
        column: x,
        direction: L.detail.direction,
        matched: _._filteredData.length,
        total: _._data.length
      });
    }, T.addEventListener("ashlar-sort:change", this._onSort), this._onFilterChange = function(L) {
      if (L.preventDefault(), !L.detail) return;
      const k = L.detail.key, x = L.detail.values || [];
      if (k) {
        if (x.length === 0)
          delete _._columnFilters[k];
        else {
          const D = [];
          for (let O = 0; O < x.length; O++)
            D.push(x[O].toLowerCase());
          _._columnFilters[k] = D;
        }
        _._applyFilterAndSort(), _._vStart = -1, _._vEnd = -1, _._render(), _._updateFooter(), I(T, "ashlar-table:filter", {
          term: _._searchTerm,
          matched: _._filteredData.length,
          total: _._data.length
        });
      }
    }, T.addEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype._syncSource = function() {
    const w = this.dom.getAttribute("data-ashlar-table-source");
    w !== this._boundSource && (this.isDataDriven || (this._authoredRows = this._data.map(function(_) {
      return _.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = w, this.isDataDriven = w !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._rowHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), ot(this._authoredVisibility, this._loadingIndicator, !0), this.tbody && _t(this.tbody, this.isDataDriven ? [] : this._authoredRows || []), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredRows = null));
  }, E.prototype._parseRows = function() {
    const w = this.tbody.rows, _ = this.ths;
    this._data = [], w.length > 0 && (this._rowHeight = w[0].offsetHeight || 40), this._lockColumnWidths();
    for (let T = 0; T < w.length; T++) {
      const L = w[T], k = [], x = [], D = [];
      for (let H = 0; H < L.cells.length; H++) {
        const U = L.cells[H], K = U.textContent.trim();
        k[H] = vt(U), x[H] = K.toLowerCase(), U.querySelector("[data-ashlar-table-row-action]") || D.push(K.toLowerCase());
      }
      let O = null;
      if (this.isDataDriven) {
        O = {};
        const H = L.getAttribute("data-ashlar-table-row-id");
        H != null && (O.id = H);
        for (let U = 0; U < _.length; U++) {
          const K = _[U].getAttribute("data-ashlar-table-col");
          if (K) {
            const V = U;
            if (V < L.cells.length) {
              const Y = L.cells[V];
              O[K] = vt(Y);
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
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), I(this.dom, "ashlar-table:ready", {
      total: this._data.length
    });
  }, E.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven) {
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
      return;
    }
    const w = this._data || [], _ = this._searchTerm, T = _ ? _.split(/\s+/).filter(Boolean) : [], L = this._columnFilters || {}, k = Object.keys(L), x = k.length > 0, D = {};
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
            const V = O.rawTexts && O.rawTexts[U] != null ? O.rawTexts[U] : "", Y = O.values && O.values[U] != null ? String(O.values[U]).toLowerCase() : "";
            (H.indexOf(V) !== -1 || H.indexOf(Y) !== -1) && (K = !0);
          }
          if (!K && O.attrs && O.attrs[P] !== void 0 && H.indexOf(O.attrs[P]) !== -1 && (K = !0), !K) return !1;
        }
      return !0;
    }), this._sortCol >= 0 && this._sortDir) {
      const O = this._sortCol, F = this._sortDir === "desc" ? -1 : 1, P = v(this.dom), H = this._filteredData.map(function(K) {
        return K.values ? K.values[O] : void 0;
      }), U = Oe(H);
      this._filteredData.sort(function(K, V) {
        const Y = K.values ? K.values[O] : void 0, tt = V.values ? V.values[O] : void 0;
        return Me(Y, tt, U, P) * F;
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
    const _ = this.dom ? this.dom.clientWidth : 0, T = this.ths.map(function(D) {
      return D.offsetWidth;
    }), L = T.reduce(function(D, O) {
      return D + O;
    }, 0), k = _ > 0 && L > 0 && L <= _ + 1, x = document.createElement("colgroup");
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
        const w = this._lastTotal, _ = this.visibleCount;
        if (w === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        if (this._filteredData.length === 0 || _ === 0) {
          if (this._disableVirtualScroll(), !this.isLoaded) {
            this._showLoadingState();
            return;
          }
          this._showEmptyState();
          return;
        }
        this._filteredData.length > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const w = this._filteredData.length;
        w === 0 && (this._searchTerm || Object.keys(this._columnFilters).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : w > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
    }
  }, E.prototype._renderAll = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this, _ = this.table && this.table.parentElement || this.tbody, T = this._filteredData;
    if (this.isDataDriven && !this._hasInitialSeed || T.length > 0 && !T[0].html && !T[0].el) {
      const L = this._rowsFor(T);
      ke(_, function() {
        _t(w.tbody, L);
      }), this._selectable && this._updateSelectAll();
    } else {
      const L = [];
      for (let k = 0; k < T.length; k++) {
        const x = T[k].el || y(T[k]);
        x && (T[k].el = x, x._ashlarRecord = T[k], L.push(x));
      }
      ke(_, function() {
        _t(w.tbody, L);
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
        let _ = null;
        this.isDataDriven && this._data.length > 0 && (_ = this._buildRow(this._data[0])), _ && this.tbody && (this.tbody.appendChild(_), this._rowHeight = _.offsetHeight || 40, _.remove());
      }
    this.tbody && !this._windowed && this._ensureSpacers(this.ths.length || 1), this._scroll = Nr({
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
    const _ = [], T = Array.from(w.querySelectorAll("[data-ashlar-table-cell-attr]"));
    w.hasAttribute("data-ashlar-table-cell-attr") && T.push(w);
    for (let L = 0; L < T.length; L++) {
      const k = T[L].getAttribute("data-ashlar-table-cell-attr").split(",");
      for (let x = 0; x < k.length; x++) {
        const D = k[x].trim().split(":");
        if (D.length !== 2) continue;
        const O = D[1].trim();
        if (qe(O)) {
          j('[ashlar-table] Refusing to bind unsafe attribute "' + O + '" in data-ashlar-table-cell-attr', T[L]);
          continue;
        }
        const F = T[L].getAttribute(O);
        _.push({ el: T[L], field: D[0].trim(), attr: O, base: F, last: F });
      }
    }
    return w._ashlarBindings = { tokens: br(w), cellAttrs: _ }, w._ashlarBindings;
  }, E.prototype._hasRowTemplate = function() {
    const w = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(w + ", template[data-ashlar-table-row]") || document.querySelector(w));
  }, E.prototype._cloneRow = function() {
    let w = rt(this.dom, this.name + "-row", "ashlar-table");
    if (!w) {
      const T = this.dom.querySelector("template[data-ashlar-table-row]");
      T && (w = document.importNode(T.content, !0));
    }
    const _ = w ? w.querySelector("[data-ashlar-table-row]") || w.firstElementChild : null;
    return _ && this._compileRowBindings(_), _;
  }, E.prototype._createTemplateRow = function() {
    const w = this._cloneRow();
    return !w && yt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), w;
  }, E.prototype._updateRow = function(w, _) {
    _ && (w._ashlarBindings || this._compileRowBindings(w), this._bindRow(w, _));
  }, E.prototype._bindRow = function(w, _) {
    w._ashlarRecord = _;
    const T = w._ashlarBindings;
    if (T) {
      Qe(T.tokens, _);
      for (let k = 0; k < T.cellAttrs.length; k++) {
        const x = T.cellAttrs[k], D = _[x.field], O = D == null ? x.base : String(D);
        if (Ie(x.attr) && O !== null && !Nt(O, x.attr)) {
          x.last !== Zn && j('[ashlar-table] Refusing unsafe URL for "' + x.attr + '" in data-ashlar-table-cell-attr', x.el), x.last = Zn, x.el.hasAttribute(x.attr) && x.el.removeAttribute(x.attr);
          continue;
        }
        O !== x.last && (x.last = O, g(x.el, x.attr, O));
      }
      if (T.tokens.texts.length === 0 && T.tokens.attrs.length === 0) {
        T.columns ?? (T.columns = this.ths.flatMap(function(k, x) {
          const D = k.getAttribute("data-ashlar-table-col"), O = w.cells[x];
          return D && O ? [{ field: D, cell: O, initial: Array.from(O.childNodes, function(F) {
            return F.cloneNode(!0);
          }), last: null }] : [];
        }));
        for (const k of T.columns) {
          const x = _[k.field], D = x == null ? null : String(x);
          D !== k.last && (k.last = D, D !== null ? k.cell.textContent = D : k.cell.replaceChildren(...k.initial.map(function(O) {
            return O.cloneNode(!0);
          })));
        }
      }
    }
    const L = _.id == null ? null : String(_.id);
    if (g(w, "data-ashlar-table-row-id", L), this._selectable) {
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
    this._topSpacer = b(w), this._topTd = this._topSpacer.firstChild, this._bottomSpacer = b(w), this._bottomTd = this._bottomSpacer.firstChild, this.tbody.insertBefore(this._topSpacer, this.tbody.firstChild), this.tbody.appendChild(this._bottomSpacer);
  }, E.prototype._setSpacers = function(w, _) {
    this._topTd.style.height = w > 0 ? w + "px" : "0px", this._topSpacer.style.display = w > 0 ? "" : "none", this._bottomTd.style.height = _ > 0 ? _ + "px" : "0px", this._bottomSpacer.style.display = _ > 0 ? "" : "none";
  }, E.prototype._growPool = function(w) {
    for (; this._rowPool.length < w; ) {
      const _ = this._createTemplateRow();
      if (!_) break;
      this._rowPool.push(_), this.tbody.insertBefore(_, this._bottomSpacer);
    }
  }, E.prototype._assignPool = function(w, _, T) {
    const L = Math.min(T, w.length - _), k = S(this.tbody), x = C(k), D = [], O = [], F = /* @__PURE__ */ new Set();
    for (let K = 0; K < L; K++) {
      const V = A(w[_ + K]);
      D.push(V);
      const Y = x.take(V);
      Y && F.add(Y), O.push(Y);
    }
    ve("ashlar-table", this.name, D, this.tbody);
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
  }, E.prototype._showServerRows = function(w) {
    const _ = new Map(this._rowPool.map(function(T) {
      return [T._ashlarRecord, T];
    }));
    this._rowPool = w.map(function(T) {
      const L = T.el || _.get(T) || y(T);
      return L && (T.el = L, L._ashlarRecord = T), L;
    }).filter(Boolean), _t(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
  }, E.prototype._shiftRowPool = function(w) {
    const _ = this._rowPool, T = Math.abs(w);
    if (!(T === 0 || T >= _.length))
      if (w > 0) {
        const L = _.splice(0, T);
        for (let k = 0; k < T; k++) this.tbody.insertBefore(L[k], this._bottomSpacer);
        _.push(...L);
      } else {
        const L = _.splice(_.length - T, T), k = _[0];
        for (let x = 0; x < T; x++) this.tbody.insertBefore(L[x], k);
        _.unshift(...L);
      }
  }, E.prototype._renderVirtual = function() {
    const w = this._filteredData, _ = w.length;
    if (!this._rowHeight || !_) return;
    const T = this._scroll.metrics();
    let L = T.offset;
    if (this._vResized) {
      this._vResized = !1;
      const Y = this._vEnd - this._vStart, tt = this._rowPool && this._rowPool[Y - 1], gt = tt ? (tt.getBoundingClientRect().bottom - this._rowPool[0].getBoundingClientRect().top) / Y : 0;
      gt && gt !== this._rowHeight && (this._rowHeight = gt, this._vStart = -1, this._vTop > 0 && (L = this._vTop * gt));
    }
    const k = this._rowHeight;
    this._vTop = L / k;
    const x = Ye(L, T.height, k, _), D = x.start, O = x.end;
    if (D === this._vStart && O === this._vEnd) return;
    const F = this._vStart, P = F >= 0;
    this._vStart = D, this._vEnd = O;
    const H = this.ths.length || 1, U = O - D;
    this._ensureSpacers(H), this._rowPool || (this._rowPool = []);
    const K = this._hasInitialSeed, V = !K && !this._hasRowTemplate();
    if (K)
      this._showServerRows(w.slice(D, O)), this._setSpacers(x.topPadding, x.bottomPadding);
    else if (V)
      this._setSpacers(x.topPadding, x.bottomPadding), this._rowPool = this._rowsFor(w.slice(D, O), H), _t(this.tbody, [this._topSpacer].concat(this._rowPool, [this._bottomSpacer]));
    else {
      P ? (this._growPool(U), this._shiftRowPool(D - F)) : this._assignPool(w, D, U), this._setSpacers(x.topPadding, x.bottomPadding);
      for (let Y = 0; Y < this._rowPool.length; Y++) {
        const tt = this._rowPool[Y], gt = D + Y;
        if (Y < U && gt < _) {
          tt.style.display && (tt.style.display = "");
          const Ft = w[gt];
          if (P && tt._ashlarRecord === Ft) continue;
          this._updateRow(tt, Ft);
        } else tt.style.display !== "none" && (tt.style.display = "none");
      }
    }
    this._selectable && (K ? this._restoreSelection() : this._updateSelectAll()), L !== T.offset && this._scroll.scrollBy(L - T.offset);
  }, E.prototype._showLoadingState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let _ = null, T = rt(this.dom, this.name + "-loading", "ashlar-table") || rt(this.dom, "table-loading", "ashlar-table");
    if (!T) {
      const L = this.dom.querySelector("template[data-ashlar-table-loading]");
      L && (T = document.importNode(L.content, !0));
    }
    if (T)
      if (T.tagName === "TR")
        _ = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(w)), L.appendChild(T);
        const k = document.createElement("tr");
        k.appendChild(L), _ = k;
      }
    _ ? (_.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(_)) : this.tbody.replaceChildren();
  }, E.prototype._showEmptyState = function() {
    this._rowPool = null, this._topSpacer = null, this._topTd = null, this._bottomSpacer = null, this._bottomTd = null;
    const w = this.ths.length || 1;
    let _ = null, T = null;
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
        _ = T;
      else {
        const L = document.createElement("td");
        L.setAttribute("colspan", String(w)), L.appendChild(T);
        const k = document.createElement("tr");
        k.appendChild(L), _ = k;
      }
    _ ? (_.setAttribute("data-ashlar-table-empty", ""), this.tbody.replaceChildren(_)) : this.tbody.replaceChildren(), I(this.dom, "ashlar-table:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, E.prototype._markHtmlRow = function(w, _) {
    if (w._ashlarRecord = _, _.id != null && g(w, "data-ashlar-table-row-id", String(_.id)), this._selectable) {
      const T = w.getAttribute("data-ashlar-table-row-id"), L = T !== null && this.selectedIds.has(T);
      w.classList.toggle("ashlar-row-selected", L);
      const k = w.querySelector("[data-ashlar-table-row-select]");
      k && k.checked !== L && (k.checked = L);
    }
  }, E.prototype._buildRow = function(w) {
    if (this._hasRowTemplate()) {
      const _ = this._cloneRow();
      if (_)
        return this._bindRow(_, w), _;
    }
    if (w && w.html) {
      const _ = y(w);
      return _ && (_._ashlarHtml = w.html, _._ashlarHtmlKey = we(w, "data-ashlar-table-row-id"), this._markHtmlRow(_, w)), _;
    }
    return yt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom), null;
  }, E.prototype._rowsFor = function(w, _) {
    const T = this._hasRowTemplate(), L = T ? C(S(this.tbody)) : null, k = T ? null : q(this.tbody), x = [], D = [];
    let O = !1;
    for (let F = 0; F < w.length; F++) {
      const P = w[F];
      if (P === null) {
        D.push(this._buildPlaceholderRow(_));
        continue;
      }
      if (T) {
        const H = A(P);
        x.push(H);
        let U = L.take(H);
        U ? this._bindRow(U, P) : U = this._buildRow(P), U && D.push(U);
      } else if (P && P.html) {
        const H = we(P, "data-ashlar-table-row-id");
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
      } else O || (O = !0, yt(this.dom) && j(`[ashlar-table] Missing row template: <template data-ashlar-template="${this.name}-row">`, this.dom));
    }
    return ve("ashlar-table", this.name, x, this.tbody), D;
  }, E.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-table--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    dr(this, "ashlar-table:request-data", "table");
  }, E.prototype._enterWindowedMode = function() {
    const w = this, _ = this.dom;
    this._onCacheChange = function() {
      w._cache !== T || _.getAttribute("data-ashlar-table-source") !== w._boundSource || (w.totalCount = w._cache.grandTotal, w.visibleCount = w._cache.logicalTotal, w._lastTotal = w._cache.grandTotal, w.isLoaded = !0, w._initialLoaded = !0, w._vStart = -1, w._vEnd = -1, w._render(), w._updateFooter(), I(_, "ashlar-table:rendered", {
        table: w.name,
        total: w.totalCount,
        visible: w.visibleCount
      }));
    }, this._renderBatch = Ot(this._onCacheChange);
    const T = this._cache = Dr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(L, k, x) {
        _.getAttribute("data-ashlar-table-source") === w._boundSource && I(_, "ashlar-table:request-data", {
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
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && jt(this._authoredVisibility, this._selectAllCheckbox);
  }, E.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._data = [], this._filteredData = [], this._lastTotal = 0, this._lastFiltered = 0, this.isLoaded = !1, this._vStart = -1, this._vEnd = -1, this._requestData();
  }, E.prototype._measureWindowedRow = function() {
    const w = this._cache.peek(), _ = w ? this._buildRow(w) : null;
    if (!_ || !this.tbody) return 0;
    this.tbody.appendChild(_);
    const T = _.offsetHeight || 40;
    return _.remove(), T;
  }, E.prototype._buildPlaceholderRow = function(w) {
    const _ = document.createElement("tr");
    _.className = "ashlar-table__placeholder", _.setAttribute("aria-hidden", "true"), _.style.height = this._rowHeight + "px";
    const T = document.createElement("td");
    return T.setAttribute("colspan", w), _.appendChild(T), _;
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
    const _ = w.logicalTotal;
    if (!this._rowHeight || !_) return;
    const T = this._scroll.metrics(), L = Ye(T.offset, T.height, this._rowHeight, _);
    if (L.start === this._vStart && L.end === this._vEnd) return;
    this._vStart = L.start, this._vEnd = L.end;
    const k = this.ths.length || 1, x = [];
    for (let D = L.start; D < L.end; D++) x.push(w.has(D) ? w.get(D) : null);
    this._ensureSpacers(k), this._setSpacers(L.topPadding, L.bottomPadding), _t(this.tbody, [this._topSpacer].concat(this._rowsFor(x, k), [this._bottomSpacer])), this._lockColumnWidths(), w.ensure(L.start, L.end);
  }, E.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox || !this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ashlar-table-row]"), _ = [];
    for (let L = 0; L < w.length; L++) {
      const k = w[L].getAttribute("data-ashlar-table-row-id");
      k != null && _.push(k);
    }
    const T = Ki(_, this.selectedIds);
    this._selectAllCheckbox.checked = T.isAllSelected, this._selectAllCheckbox.indeterminate = T.isIndeterminate;
  }, E.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
    for (let _ = 0; _ < w.length; _++) {
      const T = w[_].getAttribute("data-ashlar-table-row-id"), L = T != null && this.selectedIds.has(T);
      w[_].classList.toggle("ashlar-row-selected", L);
      const k = w[_].querySelector("[data-ashlar-table-row-select]");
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
    if (this._onSelectionChange = function(_) {
      const T = _.target.closest("[data-ashlar-table-row-select]");
      if (!T) return;
      const L = T.closest("[data-ashlar-table-row]");
      if (!L) return;
      const k = L.getAttribute("data-ashlar-table-row-id");
      if (k == null) {
        T.checked = !1;
        return;
      }
      w.selectedIds = Yn(w.selectedIds, k, T.checked), L.classList.toggle("ashlar-row-selected", T.checked), w.selectedCount = w.selectedIds.size, w._updateSelectAll(), w._updateFooter(), I(w.dom, "ashlar-table:select", {
        table: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedCount
      });
    }, this.tbody && this.tbody.addEventListener("change", this._onSelectionChange), this._createdSelectAll = !1, this._selectAllCheckbox = this.dom.querySelector('[data-ashlar-table-col-select] input[type="checkbox"]') || this.dom.querySelector("[data-ashlar-table-col-select]"), this._selectAllCheckbox && this._selectAllCheckbox.tagName === "TH") {
      const _ = document.createElement("input");
      _.type = "checkbox";
      const T = w.dom.querySelector('[data-ashlar-table-dict="select-all"]'), L = w.dom.getAttribute("data-ashlar-table-select-all-label") || (T ? T.textContent.trim() : null) || "Select all";
      _.setAttribute("aria-label", L), this._selectAllCheckbox.appendChild(_), this._selectAllCheckbox = _, this._createdSelectAll = !0;
    }
    if (this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const _ = w._selectAllCheckbox.checked, T = w.tbody ? w.tbody.querySelectorAll("[data-ashlar-table-row]") : [], L = [];
      for (let k = 0; k < T.length; k++) {
        const x = T[k].getAttribute("data-ashlar-table-row-id"), D = T[k].querySelector("[data-ashlar-table-row-select]");
        x != null && (L.push(x), T[k].classList.toggle("ashlar-row-selected", _), D && (D.checked = _));
      }
      w.selectedIds = Ve(w.selectedIds, L, _), w.selectedCount = w.selectedIds.size, I(w.dom, "ashlar-table:select-all", {
        table: w.name,
        selected: _
      }), I(w.dom, "ashlar-table:select", {
        table: w.name,
        selectedIds: w.selectedIds,
        count: w.selectedCount
      }), w._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ot(this._authoredVisibility, this._selectAllCheckbox, !0)), this.tbody) {
      const _ = this.tbody.querySelectorAll("[data-ashlar-table-row]");
      for (let T = 0; T < _.length; T++) {
        const L = _[T].querySelector("[data-ashlar-table-row-select]"), k = _[T].getAttribute("data-ashlar-table-row-id");
        L && L.checked && k != null && (w.selectedIds = Yn(w.selectedIds, k, !0), _[T].classList.add("ashlar-row-selected"));
      }
      this.selectedCount = this.selectedIds.size, this.selectedCount > 0 && this._updateSelectAll();
    }
  }, E.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), jt(this._authoredVisibility, this._selectAllCheckbox), this._createdSelectAll && (this._selectAllCheckbox.remove(), this._createdSelectAll = !1), this._selectAllCheckbox = null), this.selectedIds = Ve(this.selectedIds, Array.from(this.selectedIds), !1), this.selectedCount = 0, this.tbody) {
        const w = this.tbody.querySelectorAll("[data-ashlar-table-row]");
        for (let _ = 0; _ < w.length; _++) {
          w[_].classList.remove("ashlar-row-selected");
          const T = w[_].querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      for (let w = 0; w < this._data.length; w++) {
        const _ = this._data[w] && this._data[w].el;
        if (_) {
          _.classList.remove("ashlar-row-selected");
          const T = _.querySelector("[data-ashlar-table-row-select]");
          T && (T.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, E.prototype._updateFooter = function() {
    let w = 0, _ = 0;
    this.isDataDriven ? (w = this._lastTotal != null ? this._lastTotal : this._data.length, _ = this.visibleCount) : (w = this._data.length, _ = this._filteredData.length);
    const T = _ < w;
    if (this._totalSpan && l(this._totalSpan, w), this._filteredSpan && l(this._filteredSpan, T ? _ : null), this._filteredWrap && ot(this._authoredVisibility, this._filteredWrap, !T), this._selectedSpan) {
      const L = this.selectedIds ? this.selectedIds.size : 0;
      l(this._selectedSpan, L > 0 ? L : null), this._selectedWrap && ot(this._authoredVisibility, this._selectedWrap, L === 0);
    }
  }, E.prototype._unbindSourceMode = function() {
    clearTimeout(this._initialRequestTimer), this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-table:set-data", this._onSetData), this.dom.removeEventListener("ashlar-table:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-table:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-table:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-table:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onRowClick), this.tbody.removeEventListener("click", this._onRowAction))) : (this._emptyTbodyObserver && (this._emptyTbodyObserver.disconnect(), this._emptyTbodyObserver = null), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange));
  }, E.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const w = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), w && this._renderAll(), this.dom.removeEventListener("ashlar-table:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-table:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-table:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll), this._createdSelectAll && this._selectAllCheckbox.remove()), this._colgroup && (this._colgroupOwned && this._colgroup.remove(), this._colgroup = null, this._colgroupOwned = !1), this.table && (this.table.style.tableLayout = ""), this._windowed && this._teardownWindow(), this.dom.classList.remove("ashlar-table--loading"), this.dom.removeAttribute("aria-busy"), this._loadingIndicator = null;
    for (const _ of Array.from(this._authoredVisibility.keys())) jt(this._authoredVisibility, _);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, E, "ashlar-table", {
    attributes: p
  });
})();
(function() {
  const t = "data-ashlar-table-coordinator", e = "ashlarTableCoordinator";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-table-coordinator": { type: "marker", description: "Mounts table coordinator mediating between table, search, filter, and pagination" }
  };
  document.addEventListener("keydown", function(m) {
    if (m.key !== "/" || m.defaultPrevented || document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.isContentEditable)) return;
    const p = document.querySelector("[" + t + "] [data-ashlar-search-for]") || document.querySelector("[data-ashlar-search-for]");
    if (!p) return;
    const h = p.tagName === "INPUT" || p.tagName === "TEXTAREA" ? p : p.querySelector('input[type="search"], input[type="text"], input');
    h && (m.preventDefault(), h.focus());
  });
  function a(m) {
    return !(m.hasAttribute("data-ashlar-search-hide") || m.hasAttribute("data-ashlar-filter-hide") || m.hidden || m.classList && m.classList.contains("hidden") || m.style && m.style.display === "none");
  }
  function d(m) {
    if (m._emptyEl) return m._emptyEl;
    const p = m.dom.querySelector("template[data-ashlar-table-empty]");
    if (!p) return null;
    const h = p.content.firstElementChild;
    if (!h) return null;
    const f = document.importNode(h, !0);
    f.setAttribute("data-ashlar-table-empty", ""), f.classList.add("hidden"), f.hidden = !0;
    const v = m.dom.querySelector("table");
    return v ? ((v.closest(".table-container") || v).insertAdjacentElement("afterend", f), m._emptyEl = f, f) : null;
  }
  function c(m) {
    const p = m.dom.querySelector("table");
    if (!p || p.hasAttribute("data-ashlar-table") || p.parentElement && p.parentElement.hasAttribute("data-ashlar-table") || !m.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = d(m);
    if (!f) return;
    const v = p.querySelectorAll("tbody tr");
    let l = !1;
    for (let A = 0; A < v.length; A++) {
      const S = v[A];
      if (!S.hasAttribute("data-ashlar-table-empty") && a(S)) {
        l = !0;
        break;
      }
    }
    v.length > 0 && !l ? (f.classList.remove("hidden"), f.hidden = !1) : (f.classList.add("hidden"), f.hidden = !0);
  }
  function i(m) {
    const p = m.dom.querySelector("table");
    if (!p || p.hasAttribute("data-ashlar-table") || p.parentElement && p.parentElement.hasAttribute("data-ashlar-table") || !m.dom.querySelector("template[data-ashlar-table-empty]")) return;
    const f = p.querySelector("tbody") || p, v = new MutationObserver(function() {
      c(m);
    });
    v.observe(f, {
      attributes: !0,
      attributeFilter: ["data-ashlar-search-hide", "data-ashlar-filter-hide", "hidden", "class", "style"],
      subtree: !0,
      childList: !0
    }), m._emptyObserver = v, c(m);
  }
  function o(m) {
    return this.dom = m, this._emptyEl = null, this._emptyObserver = null, u(this), i(this), this;
  }
  function s(m, p) {
    const h = p ? '[data-ashlar-search-for="' + p + '"]' : "[data-ashlar-search-for]", f = m.querySelector(h) || document.querySelector(h);
    return f ? f.tagName === "INPUT" || f.tagName === "TEXTAREA" ? f : f.querySelector("input, textarea") : null;
  }
  function r(m, p) {
    if (p) {
      const f = m.querySelectorAll('[data-ashlar-filter="' + p + '"]');
      if (f.length > 0) return f;
      const v = document.querySelectorAll('[data-ashlar-filter="' + p + '"]');
      if (v.length > 0) return v;
    }
    const h = m.querySelectorAll("[data-ashlar-filter]");
    return h.length > 0 ? h : document.querySelectorAll("[data-ashlar-filter]");
  }
  function u(m) {
    const p = m.dom;
    function h(f) {
      const v = f.target;
      if (v && v.hasAttribute && (v.hasAttribute("data-ashlar-table") || v.tagName === "TABLE")) return v;
      const l = f.detail && f.detail.targetId || v && v.id;
      if (!l) return null;
      const g = typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(l) : l.replace(/(["\\])/g, "\\$1");
      return p.querySelector('[data-ashlar-table-source="' + g + '"]') || p.querySelector('[data-ashlar-table="' + g + '"]') || (p.id === l ? p : null) || document.getElementById(l);
    }
    m._handlers = {
      // Query state is not forwarded here. The source owns search/filter/sort
      // (docs/architecture/shared-query.md) and ashlar-data-coordinator re-serves
      // every view bound to it — a second forwarder would fetch twice for one
      // user change. What is left is the header indicator, which is Layer 2
      // policy: ashlar-table never sets this class itself.
      filter: function(f) {
        if (!f.detail) return;
        const v = h(f);
        if (!v) return;
        const l = f.detail.key, g = f.detail.values || [], A = v.querySelectorAll("th");
        for (let S = 0; S < A.length; S++)
          if ((A[S].getAttribute("data-ashlar-table-filter-col") || A[S].getAttribute("data-ashlar-filter-col") || A[S].getAttribute("data-ashlar-filter-key") || A[S].getAttribute("data-ashlar-field")) === l) {
            const q = A[S].querySelector("[data-ashlar-table-col-filter]");
            q && q.classList.toggle("ashlar-filter-active", g.length > 0);
            break;
          }
        c(m);
      },
      // Clear-all has no ID binding of its own — resolve structurally,
      // scoped to this host only (never document-wide).
      clear: function(f) {
        const v = f.target.closest("[data-ashlar-table-clear], [data-ashlar-table-clear-all]");
        if (!v) return;
        const l = v.closest("[data-ashlar-table], table") || p.querySelector("[data-ashlar-table], table");
        if (!l) return;
        const g = l.ashlarTable && l.ashlarTable.name || l.id, A = l.querySelectorAll("th");
        for (let b = 0; b < A.length; b++) {
          const E = A[b].querySelector("[data-ashlar-table-col-filter]");
          E && E.classList.remove("ashlar-filter-active");
        }
        const S = l.getAttribute("data-ashlar-table-source") || l.id, C = S ? document.getElementById(S) || p.querySelector('[data-ashlar-data-coordinator="' + S + '"]') : null;
        if (C && C.hasAttribute("data-ashlar-search"))
          C.setAttribute("data-ashlar-search", "");
        else {
          const b = s(p, S);
          b && b.value !== "" && (b.value = "", b.dispatchEvent(new Event("input", { bubbles: !0 })));
        }
        const q = C && C.hasAttribute("data-ashlar-data-coordinator") ? C : C && C.closest ? C.closest("[data-ashlar-data-coordinator]") : null;
        q && q.getAttribute("data-ashlar-data-coordinator-search") && q.setAttribute("data-ashlar-data-coordinator-search", "");
        const y = r(p, S);
        for (let b = 0; b < y.length; b++) {
          const E = y[b].querySelector("[data-ashlar-filter-reset]");
          if (!E) continue;
          const w = y[b].querySelectorAll("input:not([data-ashlar-filter-reset]):checked").length > 0;
          (!E.checked || w) && (E.checked = !0, E.dispatchEvent(new Event("change", { bubbles: !0 })));
        }
        l.ashlarTable && !l.hasAttribute("data-ashlar-table-source") && I(l, "ashlar-table:request-clear-filters", { table: g }), c(m);
      }
    }, p.addEventListener("ashlar-filter:change", m._handlers.filter), p.addEventListener("click", m._handlers.clear);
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
    var b;
    (b = y[e]) == null || b._syncSource();
  }
  function o(y) {
    const b = y[e];
    b && (b._selectable ? b._enableSelection() : b._disableSelection());
  }
  function s(y) {
    const b = y[e];
    if (!b || !b.isDataDriven || y.getAttribute("data-ashlar-list-source") !== b._boundSource) return;
    const E = y.hasAttribute("data-ashlar-list-window");
    E && !b._windowed ? (b._queryGen++, b._data = [], b._filteredData = [], b._hasInitialSeed = !1, b._enterWindowedMode(), b._kickWindowInitial()) : !E && b._windowed ? b._exitWindowedMode() : E && b._windowed && b._cache.configure({ windowSize: b._windowSize });
  }
  function r(y) {
    const b = y[e];
    !b || !b.isDataDriven || !b._windowed || !b._cache || b._cache.configure({ pageSize: b._windowPage });
  }
  function u(y) {
    const b = y[e];
    !b || !b.isDataDriven || !b._windowed || !b._cache || b._cache.configure({ threshold: b._windowThreshold });
  }
  function m(y) {
    const b = y[e];
    !b || !b.isDataDriven || !b._windowed || !b._cache || !(b._declaredTotal >= 0) || b._cache.setGrandTotal(b._declaredTotal);
  }
  const p = {
    "data-ashlar-list": { prop: "name", type: "string", read: Q, fallback: "", description: "List instance name or identifier" },
    "data-ashlar-list-source": { prop: "source", type: "string", read: Q, fallback: "", effect: i, description: "Source store or coordinator addressing" },
    "data-ashlar-list-selectable": { prop: "_selectable", type: "boolean", read: kt, effect: o, description: "Enables item selection controls" },
    "data-ashlar-list-window": { prop: "_windowSize", type: "integer", fallback: 1e3, min: 10, effect: s, description: "Virtual scrolling window size in items" },
    "data-ashlar-list-window-page": { prop: "_windowPage", type: "integer", fallback: 200, min: 5, effect: r, description: "Virtual scrolling slice page size" },
    "data-ashlar-list-window-threshold": { prop: "_windowThreshold", type: "integer", fallback: 25, min: 0, effect: u, description: "Scroll threshold margin in items to trigger page fetch" },
    "data-ashlar-list-count": { prop: "_declaredTotal", type: "integer", min: 0, effect: m, description: "Total item count override for virtual scrollbar calculation" },
    "data-ashlar-list-empty": { type: "marker", description: "Container for list empty state" },
    "data-ashlar-list-field": { type: "string", description: "Field name mapping for list item binding" }
  }, h = J(p);
  function f(y, b) {
    if (y == null || isNaN(y)) return "";
    try {
      return new Intl.NumberFormat(Z(b)).format(y);
    } catch {
      return String(y);
    }
  }
  function v(y) {
    if (!y) return 0;
    const b = getComputedStyle(y), E = parseFloat(b.marginTop) || 0, w = parseFloat(b.marginBottom) || 0;
    return y.offsetHeight + E + w;
  }
  function l(y) {
    return Array.from(y.children).filter((b) => b.tagName === "TEMPLATE");
  }
  function g(y) {
    return Array.from(y.children).filter((b) => b.tagName !== "TEMPLATE" && !b.classList.contains("ashlar-list__spacer"));
  }
  function A(y) {
    return y.id == null ? null : String(y.id);
  }
  function S(y, b) {
    let E = null;
    for (const w in b)
      (!(w in y) || y[w] !== b[w]) && (E || (E = {}), E[w] = b[w]);
    for (const w in y)
      if (!(w in b) || b[w] === void 0 && y[w] !== void 0) return !1;
    return E;
  }
  function C(y, b) {
    if (!y || !b || typeof b != "object") return !1;
    for (const E in b)
      if (E !== "html" && b[E] != null != (y[E] != null))
        return !1;
    for (const E in y)
      if (E !== "html" && b[E] != null != (y[E] != null))
        return !1;
    return !0;
  }
  function q(y) {
    this.dom = y, this._authoredVisibility = /* @__PURE__ */ new Map(), X(this, y, h), this.tbody = y.querySelector("[data-ashlar-list-body]") || y, this._boundSource = y.getAttribute("data-ashlar-list-source"), this.isDataDriven = this._boundSource !== null, this._queryGen = 0, this._totalSpan = y.querySelector("[data-ashlar-list-total]"), this._filteredSpan = y.querySelector("[data-ashlar-list-filtered]"), this._filteredSpan && (this._filteredWrap = this._filteredSpan.parentElement !== y ? this._filteredSpan.parentElement : null), this._selectedSpan = y.querySelector("[data-ashlar-list-selected]"), this._selectedSpan && (this._selectedWrap = this._selectedSpan.parentElement !== y ? this._selectedSpan.parentElement : null), this._data = [], this._filteredData = [], this.selectedIds = /* @__PURE__ */ new Set(), this._searchTerm = "", this._filters = {}, this._sortField = null, this._sortDir = null, this._virtual = !1, this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._scroll = null, this._spacerTop = null, this._spacerBottom = null, this.isUl = this.tbody.tagName === "UL" || this.tbody.tagName === "OL";
    const b = this;
    return this._onSetSearch = function(E) {
      const w = (E.detail && E.detail.query != null ? E.detail.query : E.detail && E.detail.term != null ? E.detail.term : "").trim();
      if (b.isDataDriven)
        b.currentSearch = w, I(y, "ashlar-list:search", {
          list: b.name,
          query: b.currentSearch
        }), b._requestData();
      else {
        const _ = w.toLowerCase();
        if (_ === b._searchTerm) return;
        b._searchTerm = _, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), I(y, "ashlar-list:filter", {
          term: b._searchTerm,
          matched: b._filteredData.length,
          total: b._data.length
        });
      }
    }, y.addEventListener("ashlar-list:set-search", this._onSetSearch), this._onSearchChange = function(E) {
      E.preventDefault(), b._onSetSearch(E);
    }, y.addEventListener("ashlar-search:change", this._onSearchChange), this._onRequestClearFilters = function() {
      b.isDataDriven ? (b.currentFilters = {}, b.currentSearch = "", I(y, "ashlar-list:clear-filters", { list: b.name }), b._requestData()) : (b._searchTerm = "", b._filters = {}, b._sortField = null, b._sortDir = null, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), I(y, "ashlar-list:filter", {
        term: "",
        matched: b._filteredData.length,
        total: b._data.length
      }));
    }, y.addEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this._onRequestClearSelection = function() {
      b._selectableActive && (b.selectedIds.clear(), b._restoreSelection(), b._updateFooter(), I(y, "ashlar-list:select", { list: b.name, selectedIds: b.selectedIds, count: 0 }));
    }, y.addEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._selectableActive = !1, this._selectable && this._enableSelection(), this.isDataDriven && (this._authoredItems = g(this.tbody)), this._bindSourceMode(!0), this;
  }
  q.prototype._bindSourceMode = function(y) {
    const b = this, E = this.dom;
    this.isDataDriven ? (this.isLoaded = !1, this._initialLoaded = !1, this.totalCount = 0, this.visibleCount = 0, this.currentSort = null, this.currentFilters = {}, this.currentSearch = "", this._lastTotal = 0, this._lastFiltered = 0, this._resultSearch = "", this._hasInitialSeed = !1, this._windowed = !1, this._cache = null, E.hasAttribute("data-ashlar-list-window") && this._enterWindowedMode(), this._onSetData = function(w) {
      const _ = w.detail || {};
      if (E.getAttribute("data-ashlar-list-source") !== b._boundSource || Kt(b, _)) return;
      const T = _.data || [], L = _.total != null ? _.total : T.length;
      if (b._hasInitialSeed && !b.isLoaded && T.length === 0 && L === 0)
        return;
      const k = typeof _.search == "string" ? _.search : b.currentSearch;
      if (b._windowed) {
        b._cache.ingest(_) && (b._resultSearch = k, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"));
        return;
      }
      b._resultSearch = k, b._data = T, b._lastTotal = L, b._lastFiltered = _.filtered != null ? _.filtered : b._data.length, b.totalCount = b._lastTotal, b.visibleCount = b._lastFiltered, b.isLoaded = !0, b._initialLoaded = !0, b._hasInitialSeed = !1, E.classList.remove("ashlar-list--loading"), E.setAttribute("aria-busy", "false"), b._vStart = -1, b._vEnd = -1, b._applyFilterAndSort(), b._render(), b._updateFooter(), I(E, "ashlar-list:rendered", {
        list: b.name,
        total: b.totalCount,
        visible: b.visibleCount
      });
    }, E.addEventListener("ashlar-list:set-data", this._onSetData), this._onSetLoading = function(w) {
      if (E.getAttribute("data-ashlar-list-source") !== b._boundSource || Kt(b, w.detail)) return;
      const _ = !!(w.detail && w.detail.loading);
      _ && b._windowed && b._initialLoaded || (E.classList.toggle("ashlar-list--loading", _), E.setAttribute("aria-busy", _ ? "true" : "false"), _ && !b._initialLoaded && (b.isLoaded = !1));
    }, E.addEventListener("ashlar-list:set-loading", this._onSetLoading), this._onPageFailed = function(w) {
      E.getAttribute("data-ashlar-list-source") !== b._boundSource || Kt(b, w.detail) || !b._windowed || !b._cache || b._cache.release(w.detail && w.detail.offset);
    }, E.addEventListener("ashlar-list:page-failed", this._onPageFailed), this._onRequestRevalidate = function() {
      !b._windowed || !b._cache || b._cache.revalidate();
    }, E.addEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this._onRequestInvalidate = function() {
      !b._windowed || !b._cache || b._requestData();
    }, E.addEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this._onSort = function(w) {
      !w.detail || w.detail.field == null || (w.preventDefault(), b.currentSort = w.detail.direction === "none" ? null : { field: w.detail.field, direction: w.detail.direction }, b._requestData());
    }, E.addEventListener("ashlar-sort:change", this._onSort), this._onItemClick = function(w) {
      if (w.target.closest("[data-ashlar-item-select]") || w.target.closest("[data-ashlar-item-action]") || w.target.closest("a") || w.target.closest("button") || w.ctrlKey || w.metaKey || w.button === 1) return;
      const _ = w.target.closest("[data-ashlar-item]");
      if (!_) return;
      const T = _.getAttribute("data-ashlar-item-id"), L = _._ashlarRecord || {};
      I(E, "ashlar-list:item-click", {
        list: b.name,
        id: T,
        record: L
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemClick), this._onItemAction = function(w) {
      const _ = w.target.closest("[data-ashlar-item-action]");
      if (!_) return;
      const T = _.closest("[data-ashlar-item]");
      if (!T) return;
      const L = _.getAttribute("data-ashlar-item-action"), k = T.getAttribute("data-ashlar-item-id"), x = T._ashlarRecord || {};
      I(E, "ashlar-list:item-action", {
        list: b.name,
        id: k,
        action: L,
        record: x
      });
    }, this.tbody && this.tbody.addEventListener("click", this._onItemAction), y && g(this.tbody).length > 0 && this._parseChildren(), this._windowed ? this._kickWindowInitial() : I(E, "ashlar-list:request-data", {
      queryGen: b._queryGen,
      list: this.name,
      sort: this.currentSort,
      filters: this.currentFilters,
      search: this.currentSearch
    })) : (this._emptyObserver = null, g(this.tbody).length > 0 ? this._parseChildren() : this.tbody && (this._emptyObserver = new MutationObserver(function() {
      g(b.tbody).length > 0 && (b._emptyObserver.disconnect(), b._emptyObserver = null, b._parseChildren());
    }), this._emptyObserver.observe(this.tbody, { childList: !0 })), this._onFilterChange = function(w) {
      if (w.preventDefault(), !w.detail) return;
      const _ = w.detail.key, T = w.detail.values || [];
      if (_) {
        if (T.length === 0)
          delete b._filters[_];
        else {
          const L = [];
          for (let k = 0; k < T.length; k++)
            L.push(T[k].toLowerCase());
          b._filters[_] = L;
        }
        b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), I(E, "ashlar-list:filter", {
          term: b._searchTerm,
          matched: b._filteredData.length,
          total: b._data.length
        });
      }
    }, E.addEventListener("ashlar-filter:change", this._onFilterChange), this._onSort = function(w) {
      if (!w.detail || w.detail.field == null) return;
      w.preventDefault();
      const _ = w.detail.direction === "none" ? null : w.detail.direction;
      b._sortField = _ === null ? null : w.detail.field, b._sortDir = _, b._applyFilterAndSort(), b._vStart = -1, b._vEnd = -1, b._render(), b._updateFooter(), I(E, "ashlar-list:sorted", {
        field: b._sortField,
        direction: w.detail && w.detail.direction,
        matched: b._filteredData.length,
        total: b._data.length
      });
    }, E.addEventListener("ashlar-sort:change", this._onSort));
  }, q.prototype._syncSource = function() {
    const y = this.dom.getAttribute("data-ashlar-list-source");
    y !== this._boundSource && (this.isDataDriven || (this._authoredItems = this._data.map(function(b) {
      return b.el;
    }).filter(Boolean)), this._unbindSourceMode(), this._disableVirtualScroll(), this._boundSource = y, this.isDataDriven = y !== null, this._queryGen++, this._data = [], this._filteredData = [], this.selectedIds.clear(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._mount(this.isDataDriven ? [] : this._authoredItems || [], 0, 0), this._bindSourceMode(!this.isDataDriven), this.isDataDriven || (this._applyFilterAndSort(), this._render(), this._updateFooter(), this._authoredItems = null));
  }, q.prototype._parseChildren = function() {
    const y = g(this.tbody);
    this._data = [], y.length > 0 && (this._itemHeight = v(y[0]) || 50);
    for (let b = 0; b < y.length; b++) {
      const E = y[b], w = E.getAttribute("data-ashlar-item-id") || E.getAttribute("id"), _ = E.textContent.trim().toLowerCase();
      let T = null;
      if (this.isDataDriven) {
        T = {}, w != null && (T.id = w);
        const D = E.querySelectorAll("[data-ashlar-list-field]");
        for (let O = 0; O < D.length; O++) {
          const F = D[O], P = F.getAttribute("data-ashlar-list-field");
          P && (T[P] = vt(F));
        }
      }
      const L = {}, k = E.querySelectorAll("[data-ashlar-list-field], [data-ashlar-field]");
      for (let D = 0; D < k.length; D++) {
        const O = k[D], F = O.getAttribute("data-ashlar-list-field") || O.getAttribute("data-ashlar-field");
        F && (L[F] = vt(O));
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
        searchText: _,
        fields: L,
        ...T || {},
        el: E,
        html: E.outerHTML
      };
      E._ashlarRecord = x, this._data.push(x);
    }
    this._filteredData = this._data.slice(), this._data.length > 0 && (this._hasInitialSeed = !0), this.isDataDriven && (this._lastTotal = this._data.length, this._lastFiltered = this._data.length, this.totalCount = this._data.length, this.visibleCount = this._data.length, this._updateFooter()), this._render(), I(this.dom, "ashlar-list:ready", {
      total: this._data.length
    });
  }, q.prototype._applyFilterAndSort = function() {
    if (this.isDataDriven)
      this._filteredData = this._data ? this._data.slice() : [], this.visibleCount = this.isDataDriven && this._lastFiltered != null ? this._lastFiltered : this._filteredData.length;
    else {
      const y = this._searchTerm, b = y ? y.split(/\s+/).filter(Boolean) : [], E = this._filters || {}, w = Object.keys(E).length > 0;
      if (b.length === 0 && !w ? this._filteredData = this._data.slice() : this._filteredData = this._data.filter(function(_) {
        if (b.length > 0 && !b.every(function(L) {
          return _.searchText && _.searchText.indexOf(L) !== -1;
        }))
          return !1;
        if (w)
          for (const T in E) {
            const L = E[T];
            if (L && L.length > 0) {
              const k = _.fields && _.fields[T] !== void 0 ? _.fields[T] : _[T] !== void 0 ? _[T] : null, x = k != null ? String(k).toLowerCase() : "";
              if (L.indexOf(x) === -1) return !1;
            }
          }
        return !0;
      }), this._sortField && this._sortDir) {
        const _ = this._sortField, T = this._sortDir === "desc" ? -1 : 1, L = typeof Intl < "u" ? new Intl.Collator(Z(this.dom), { sensitivity: "base" }) : null, k = this._filteredData.map(function(D) {
          return D.fields && D.fields[_] !== void 0 ? D.fields[_] : D[_];
        }), x = Oe(k);
        this._filteredData.sort(function(D, O) {
          const F = D.fields && D.fields[_] !== void 0 ? D.fields[_] : D[_], P = O.fields && O.fields[_] !== void 0 ? O.fields[_] : O[_];
          return Me(F, P, x, L) * T;
        });
      }
    }
  }, q.prototype._render = function() {
    if (this.tbody)
      if (this.isDataDriven) {
        if (this._windowed) {
          this._renderWindowed();
          return;
        }
        const y = this._lastTotal, b = this.visibleCount;
        if (y === 0 || this._filteredData.length === 0 || b === 0) {
          this._disableVirtualScroll(), this._showEmptyState();
          return;
        }
        this._filteredData.length > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      } else {
        const y = this._filteredData.length;
        y === 0 && (this._searchTerm || Object.keys(this._filters || {}).length > 0) ? (this._disableVirtualScroll(), this._showEmptyState()) : y > Te ? (this._enableVirtualScroll(), this._renderVirtual()) : (this._disableVirtualScroll(), this._renderAll());
      }
  }, q.prototype._renderAll = function() {
    const y = this;
    if (this.isDataDriven && !this._hasInitialSeed) {
      const b = this._itemsFor(this._filteredData);
      ke(this.tbody, function() {
        y._mount(b, 0, 0);
      }), this._selectable && this._updateSelectAll();
    } else {
      const b = this._filteredData, E = [];
      for (let w = 0; w < b.length; w++) {
        const _ = b[w].el || this._parseHtmlItem(b[w].html);
        _ && (b[w].el = _, _._ashlarRecord = b[w], E.push(_));
      }
      ke(this.tbody, function() {
        y._mount(E, 0, 0);
      }), this._selectable && this._restoreSelection();
    }
  }, q.prototype._spacer = function(y, b) {
    if (b <= 0) return null;
    let E = this[y];
    return E || (E = this[y] = document.createElement(this.isUl ? "li" : "div"), E.className = "ashlar-list__spacer", E.setAttribute("aria-hidden", "true")), E.style.height = b + "px", E;
  }, q.prototype._mount = function(y, b, E) {
    const w = l(this.tbody), _ = this._spacer("_spacerTop", b), T = this._spacer("_spacerBottom", E);
    _ && w.push(_);
    for (let L = 0; L < y.length; L++) w.push(y[L]);
    T && w.push(T), _t(this.tbody, w);
  }, q.prototype._readGridLayout = function() {
    const y = getComputedStyle(this.tbody), b = y.gridTemplateColumns;
    let E = 1;
    if (b && b !== "none") {
      const _ = b.trim().split(/\s+/).filter(Boolean);
      _.length > 0 && (E = _.length);
    }
    const w = parseFloat(y.rowGap);
    return { columns: E, rowGap: isNaN(w) ? 0 : w };
  }, q.prototype._measureItemHeight = function() {
    if (this._windowed || this.isDataDriven) {
      let y = this.tbody.querySelector("[data-ashlar-item]");
      if (y) {
        this._itemHeight = v(y) || 50;
        return;
      }
      const b = this._windowed ? this._cache.peek() : this._data[0];
      b ? y = this._buildItem(b) : this._windowed && (y = this._buildPlaceholderItem()), y && (this._mount([y], 0, 0), this._itemHeight = v(y) || 50, this._mount([], 0, 0));
    } else {
      const y = this.tbody.querySelector(":scope > :not(.ashlar-list__spacer)");
      y && (this._itemHeight = v(y) || 50);
    }
  }, q.prototype._enableVirtualScroll = function() {
    if (this._virtual) return;
    this._virtual = !0, this._vStart = -1, this._vEnd = -1;
    const y = this;
    this._itemHeight || this._measureItemHeight(), this._scroll = Nr({
      host: this.dom,
      body: this.tbody,
      onFrame: function() {
        y._windowed ? y._renderWindowed() : y._renderVirtual();
      },
      onResize: function() {
        y._itemHeight = 0, y._measureItemHeight(), y._vStart = -1, y._vEnd = -1;
      }
    });
  }, q.prototype._disableVirtualScroll = function() {
    this._virtual && (this._virtual = !1, this._scroll.destroy(), this._scroll = null, this._vStart = -1, this._vEnd = -1);
  }, q.prototype._nextWindow = function(y) {
    const b = this._scroll.metrics(), E = this._readGridLayout(), w = Ye(b.offset, b.height, this._itemHeight + E.rowGap, y, Or, E.columns);
    return w.start === this._vStart && w.end === this._vEnd ? null : (this._vStart = w.start, this._vEnd = w.end, w);
  }, q.prototype._renderVirtual = function() {
    const y = this._filteredData;
    if (!this._itemHeight || !y.length) return;
    const b = this._nextWindow(y.length);
    if (b)
      if (this.isDataDriven && !this._hasInitialSeed)
        this._mount(this._itemsFor(y.slice(b.start, b.end)), b.topPadding, b.bottomPadding), this._selectable && this._updateSelectAll();
      else {
        const E = [];
        for (let w = b.start; w < b.end; w++) {
          const _ = y[w].el || this._parseHtmlItem(y[w].html);
          _ && (y[w].el = _, _._ashlarRecord = y[w], E.push(_));
        }
        this._mount(E, b.topPadding, b.bottomPadding), this._selectable && this._restoreSelection();
      }
  }, q.prototype._buildPlaceholderItem = function() {
    const y = document.createElement(this.isUl ? "li" : "div");
    return y.className = "ashlar-list__placeholder", y.setAttribute("aria-hidden", "true"), y.style.height = this._itemHeight + "px", y;
  }, q.prototype._renderWindowed = function() {
    if (this.isLoaded && this._cache.logicalTotal === 0) {
      this._disableVirtualScroll(), this._showEmptyState();
      return;
    }
    if (this._virtual || this._enableVirtualScroll(), !this._itemHeight) return;
    const y = this._nextWindow(this._cache.logicalTotal);
    if (!y) return;
    const b = [];
    for (let E = y.start; E < y.end; E++) b.push(this._cache.has(E) ? this._cache.get(E) : null);
    this._mount(this._itemsFor(b), y.topPadding, y.bottomPadding), this._cache.ensure(y.start, y.end);
  }, q.prototype._showEmptyState = function() {
    let y = null;
    if (this.isDataDriven) {
      const b = this._lastTotal != null ? this._lastTotal : this._data.length, w = this.visibleCount === 0 && b > 0, _ = w ? this.name + "-empty-filtered" : this.name + "-empty";
      if (y = rt(this.dom, _, "ashlar-list"), !y) {
        const T = this.dom.querySelector("template[data-ashlar-empty], template[data-ashlar-list-empty]");
        if (T) {
          const L = w ? "search" : "initial", k = T.content.querySelector(`[data-ashlar-empty-when="${L}"]`) || T.content.firstElementChild;
          k && (y = document.importNode(k, !0));
        }
      }
    } else {
      const b = this.dom.querySelector(`template[${n}]`);
      if (b) {
        const E = b.content.firstElementChild;
        E && (y = document.importNode(E, !0));
      }
    }
    if (y)
      if (y.tagName === "LI" || y.tagName === "TR")
        this._mount([y], 0, 0);
      else {
        const b = document.createElement(this.isUl ? "li" : "div");
        b.appendChild(y), this._mount([b], 0, 0);
      }
    else
      this._mount([], 0, 0);
    I(this.dom, "ashlar-list:empty", {
      term: this.isDataDriven ? this._resultSearch : this._searchTerm,
      total: this.isDataDriven ? this._lastTotal != null ? this._lastTotal : this._data.length : this._data.length
    });
  }, q.prototype._hasRowTemplate = function() {
    const y = '[data-ashlar-template="' + this.name + '-row"]';
    return !!(this.dom.querySelector(y + ", template[data-ashlar-item]") || document.querySelector(y));
  }, q.prototype._parseHtmlItem = function(y) {
    if (!y) return null;
    const b = document.createElement(this.isUl ? "ul" : "div");
    return b.innerHTML = y, b.firstElementChild;
  }, q.prototype._itemsFor = function(y) {
    const b = this._hasRowTemplate(), E = Wt(), w = Wt(), _ = /* @__PURE__ */ new Map(), T = Wt();
    for (let x = this.tbody.firstElementChild; x; x = x.nextElementSibling)
      x._ashlarTokens ? E.add(A(x._ashlarSeen), x) : x._ashlarHtml !== void 0 ? x._ashlarHtmlKey !== null ? w.add(x._ashlarHtmlKey, x) : x._ashlarRecord && _.set(x._ashlarRecord, x) : x._ashlarGenerated && T.add(A(x._ashlarSeen), x);
    const L = [], k = [];
    for (let x = 0; x < y.length; x++) {
      const D = y[x];
      if (D === null) {
        k.push(this._buildPlaceholderItem());
        continue;
      }
      if (b) {
        const O = A(D);
        L.push(O);
        const F = E.take(O), P = F && this._reuseItem(F, D) || this._buildTemplateItem(D);
        P && k.push(P);
      } else if (D && D.html) {
        const O = we(D, "data-ashlar-item-id");
        L.push(O);
        let F = null;
        if (O !== null) {
          const P = w.take(O);
          P && P._ashlarHtml === D.html && (F = P);
        } else {
          const P = _.get(D);
          P && P._ashlarHtml === D.html && (_.delete(D), F = P);
        }
        F || (F = this._parseHtmlItem(D.html), F && (F._ashlarHtml = D.html, F._ashlarHtmlKey = O)), F && (this._markHtmlItem(F, D), k.push(F));
      } else {
        const O = A(D);
        L.push(O);
        const F = T.take(O), P = F && this._reuseGeneratedItem(F, D) || this._buildGeneratedItem(D);
        P && k.push(P);
      }
    }
    return ve("ashlar-list", this.name, L, this.tbody), k;
  }, q.prototype._reuseItem = function(y, b) {
    const E = S(y._ashlarSeen, b);
    return E === !1 ? null : (E !== null && (Qe(y._ashlarTokens, b), it(y, E)), this._markItem(y, b), y);
  }, q.prototype._reuseGeneratedItem = function(y, b) {
    if (!C(y._ashlarSeen, b)) return null;
    const E = S(y._ashlarSeen, b);
    return E === !1 ? null : (E !== null && it(y, E), this._markItem(y, b), y);
  }, q.prototype._buildTemplateItem = function(y) {
    let b = rt(this.dom, this.name + "-row", "ashlar-list");
    if (!b) {
      const w = this.dom.querySelector("template[data-ashlar-item]");
      w && (b = document.importNode(w.content, !0));
    }
    const E = b ? b.querySelector("[data-ashlar-item]") || b.firstElementChild : null;
    return E ? (E._ashlarTokens = br(E), Qe(E._ashlarTokens, y), it(E, y), this._markItem(E, y), E) : null;
  }, q.prototype._buildGeneratedItem = function(y) {
    const b = document.createElement(this.isUl ? "li" : "div");
    if (b.setAttribute("data-ashlar-item", ""), b._ashlarGenerated = !0, y && typeof y == "object") {
      for (const E in y)
        if (E !== "html" && y[E] != null) {
          const w = document.createElement("span");
          w.setAttribute("data-ashlar-field", E), w.textContent = String(y[E]), b.appendChild(w);
        }
    }
    return this._markItem(b, y), b;
  }, q.prototype._buildItem = function(y) {
    if (this._hasRowTemplate()) {
      const b = this._buildTemplateItem(y);
      if (b) return b;
    }
    if (y && y.html) {
      const b = this._parseHtmlItem(y.html);
      return b && (b._ashlarHtml = y.html, b._ashlarHtmlKey = we(y, "data-ashlar-item-id"), this._markHtmlItem(b, y)), b;
    }
    return this._buildGeneratedItem(y);
  }, q.prototype._markItem = function(y, b) {
    y._ashlarRecord = b, (y._ashlarTokens || y._ashlarGenerated) && (y._ashlarSeen = Object.assign({}, b));
    const E = A(b);
    if (E === null ? y.removeAttribute("data-ashlar-item-id") : y.getAttribute("data-ashlar-item-id") !== E && y.setAttribute("data-ashlar-item-id", E), this._selectable) {
      const w = E !== null && this.selectedIds.has(E);
      y.classList.toggle("ashlar-item-selected", w);
      const _ = y.querySelector("[data-ashlar-item-select]");
      _ && _.checked !== w && (_.checked = w);
    }
  }, q.prototype._markHtmlItem = function(y, b) {
    if (y._ashlarRecord = b, b.id != null) {
      const E = String(b.id);
      y.getAttribute("data-ashlar-item-id") !== E && y.setAttribute("data-ashlar-item-id", E);
    }
    if (this._selectable) {
      const E = y.getAttribute("data-ashlar-item-id"), w = E !== null && this.selectedIds.has(E);
      y.classList.toggle("ashlar-item-selected", w);
      const _ = y.querySelector("[data-ashlar-item-select]");
      _ && _.checked !== w && (_.checked = w);
    }
  }, q.prototype._restoreSelection = function() {
    if (!this.tbody) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    for (let b = 0; b < y.length; b++) {
      const E = y[b].getAttribute("data-ashlar-item-id"), w = E != null && this.selectedIds.has(String(E));
      y[b].classList.toggle("ashlar-item-selected", w);
      const _ = y[b].querySelector("[data-ashlar-item-select]");
      _ && (_.checked = w);
    }
    this._updateSelectAll();
  }, q.prototype._enableSelection = function() {
    if (this._selectableActive) return;
    this._selectableActive = !0;
    const y = this;
    this._onSelectionChange = function(b) {
      const E = b.target.closest("[data-ashlar-item-select]");
      if (!E) return;
      const w = E.closest("[data-ashlar-item]");
      if (!w) return;
      const _ = w.getAttribute("data-ashlar-item-id");
      if (_ == null) {
        E.checked = !1;
        return;
      }
      E.checked ? (y.selectedIds.add(String(_)), w.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(_)), w.classList.remove("ashlar-item-selected")), y._updateSelectAll(), y._updateFooter(), I(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      });
    }, this.tbody.addEventListener("change", this._onSelectionChange), this._selectAllCheckbox = this.dom.querySelector("[data-ashlar-list-select-all]"), this._selectAllCheckbox && (this._authoredSelectAll = {
      checked: this._selectAllCheckbox.checked,
      indeterminate: this._selectAllCheckbox.indeterminate
    }, this._onSelectAll = function() {
      const b = y._selectAllCheckbox.checked, E = y.tbody.querySelectorAll("[data-ashlar-item]");
      for (let w = 0; w < E.length; w++) {
        const _ = E[w], T = _.getAttribute("data-ashlar-item-id"), L = _.querySelector("[data-ashlar-item-select]");
        T != null && (b ? (y.selectedIds.add(String(T)), _.classList.add("ashlar-item-selected")) : (y.selectedIds.delete(String(T)), _.classList.remove("ashlar-item-selected")), L && (L.checked = b));
      }
      I(y.dom, "ashlar-list:select-all", { list: y.name, selected: b }), I(y.dom, "ashlar-list:select", {
        list: y.name,
        selectedIds: y.selectedIds,
        count: y.selectedIds.size
      }), y._updateFooter();
    }, this._selectAllCheckbox.addEventListener("change", this._onSelectAll), this._windowed && ot(this._authoredVisibility, this._selectAllCheckbox, !0));
  }, q.prototype._disableSelection = function() {
    if (this._selectableActive) {
      if (this._selectableActive = !1, this.tbody && this._onSelectionChange && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && (this._onSelectAll && this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), this._authoredSelectAll && Object.assign(this._selectAllCheckbox, this._authoredSelectAll), jt(this._authoredVisibility, this._selectAllCheckbox), this._selectAllCheckbox = null), this.selectedIds.clear(), this.tbody) {
        const y = this.tbody.querySelectorAll("[data-ashlar-item]");
        for (let b = 0; b < y.length; b++) {
          y[b].classList.remove("ashlar-item-selected");
          const E = y[b].querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      for (let y = 0; y < this._data.length; y++) {
        const b = this._data[y] && this._data[y].el;
        if (b) {
          b.classList.remove("ashlar-item-selected");
          const E = b.querySelector("[data-ashlar-item-select]");
          E && (E.checked = !1);
        }
      }
      this._updateFooter();
    }
  }, q.prototype._updateSelectAll = function() {
    if (!this._selectAllCheckbox) return;
    const y = this.tbody.querySelectorAll("[data-ashlar-item]");
    let b = !0, E = !1;
    for (let w = 0; w < y.length; w++) {
      const _ = y[w].getAttribute("data-ashlar-item-id");
      if (_ != null && (E = !0, !this.selectedIds.has(_))) {
        b = !1;
        break;
      }
    }
    this._selectAllCheckbox.checked = E && b;
  }, q.prototype._requestData = function() {
    if (this._windowed) {
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.invalidate({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
      return;
    }
    dr(this, "ashlar-list:request-data", "list");
  }, q.prototype._enterWindowedMode = function() {
    const y = this, b = this.dom;
    this._onCacheChange = function() {
      y._cache !== E || b.getAttribute("data-ashlar-list-source") !== y._boundSource || (y.totalCount = y._cache.grandTotal, y.visibleCount = y._cache.logicalTotal, y._lastTotal = y._cache.grandTotal, y.isLoaded = !0, y._initialLoaded = !0, y._vStart = -1, y._vEnd = -1, y._render(), y._updateFooter(), I(b, "ashlar-list:rendered", {
        list: y.name,
        total: y.totalCount,
        visible: y.visibleCount
      }));
    }, this._renderBatch = Ot(this._onCacheChange);
    const E = this._cache = Dr({
      queryGen: this._queryGen,
      windowSize: this._windowSize,
      pageSize: this._windowPage,
      threshold: this._windowThreshold,
      fetchDebounce: 120,
      requestPage: function(w, _, T) {
        b.getAttribute("data-ashlar-list-source") === y._boundSource && I(b, "ashlar-list:request-data", {
          list: y.name,
          sort: w.sort,
          filters: w.filters,
          search: w.search,
          offset: _,
          limit: T,
          queryGen: y._cache.queryGen
        });
      },
      onChange: this._renderBatch
    });
    this._windowed = !0, this._selectable && this._selectAllCheckbox && ot(this._authoredVisibility, this._selectAllCheckbox, !0);
  }, q.prototype._kickWindowInitial = function() {
    if (this._data.length > 0) {
      const y = this._declaredTotal, b = y > 0 ? y : this._data.length;
      this._cache.ingest({
        data: this._data,
        offset: 0,
        total: b,
        filtered: b
      });
    } else
      this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._cache.requestInitial({
        sort: this.currentSort,
        filters: this.currentFilters,
        search: this.currentSearch
      });
  }, q.prototype._teardownWindow = function() {
    this._disableVirtualScroll(), this._cache && (this._queryGen = this._cache.queryGen, this._cache.destroy()), this._cache = null, this._windowed = !1, this._renderBatch = null, this._onCacheChange = null, this._selectAllCheckbox && jt(this._authoredVisibility, this._selectAllCheckbox);
  }, q.prototype._exitWindowedMode = function() {
    this._teardownWindow(), this._itemHeight = 0, this._vStart = -1, this._vEnd = -1, this._data = [], this._filteredData = [], this.dom.classList.add("ashlar-list--loading"), this.dom.setAttribute("aria-busy", "true"), this._requestData();
  }, q.prototype._updateFooter = function() {
    let y = 0, b = 0;
    this.isDataDriven ? (y = this._lastTotal != null ? this._lastTotal : this._data.length, b = this.visibleCount) : (y = this._data.length, b = this._filteredData.length);
    const E = b < y;
    if (this._totalSpan && (this._totalSpan.textContent = f(y, this.dom)), this._filteredSpan && (this._filteredSpan.textContent = E ? f(b, this.dom) : ""), this._filteredWrap && ot(this._authoredVisibility, this._filteredWrap, !E), this._selectedSpan) {
      const w = this.selectedIds ? this.selectedIds.size : 0;
      this._selectedSpan.textContent = w > 0 ? f(w, this.dom) : "", this._selectedWrap && ot(this._authoredVisibility, this._selectedWrap, w === 0);
    }
  }, q.prototype._unbindSourceMode = function() {
    this.isDataDriven ? (this._windowed && this._teardownWindow(), this.dom.removeEventListener("ashlar-list:set-data", this._onSetData), this.dom.removeEventListener("ashlar-list:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-list:page-failed", this._onPageFailed), this.dom.removeEventListener("ashlar-list:request-revalidate", this._onRequestRevalidate), this.dom.removeEventListener("ashlar-list:request-invalidate", this._onRequestInvalidate), this.dom.removeEventListener("ashlar-sort:change", this._onSort), this.tbody && (this.tbody.removeEventListener("click", this._onItemClick), this.tbody.removeEventListener("click", this._onItemAction))) : (this._emptyObserver && (this._emptyObserver.disconnect(), this._emptyObserver = null), this._onFilterChange && this.dom.removeEventListener("ashlar-filter:change", this._onFilterChange), this._onSort && this.dom.removeEventListener("ashlar-sort:change", this._onSort));
  }, q.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const y = this._virtual && !this.isDataDriven;
    this._disableVirtualScroll(), y && this._renderAll(), this.dom.removeEventListener("ashlar-list:set-search", this._onSetSearch), this.dom.removeEventListener("ashlar-search:change", this._onSearchChange), this.dom.removeEventListener("ashlar-list:request-clear-filters", this._onRequestClearFilters), this.dom.removeEventListener("ashlar-list:request-clear-selection", this._onRequestClearSelection), this._unbindSourceMode(), this.dom.classList.remove("ashlar-list--loading"), this.dom.removeAttribute("aria-busy"), this._onSelectionChange && this.tbody && this.tbody.removeEventListener("change", this._onSelectionChange), this._selectAllCheckbox && this._onSelectAll && (this._selectAllCheckbox.removeEventListener("change", this._onSelectAll), Object.assign(this._selectAllCheckbox, this._authoredSelectAll));
    for (const b of Array.from(this._authoredVisibility.keys())) jt(this._authoredVisibility, b);
    this._data = [], this._filteredData = [], delete this.dom[e];
  }, z(t, e, q, "ashlar-list", {
    attributes: p
  });
})();
(function() {
  const t = "data-ashlar-circular-progress", e = "ashlarCircularProgress";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function n(p) {
    const h = p[e];
    h && m.call(h);
  }
  const a = {
    "data-ashlar-circular-progress": { type: "float", fallback: 0, min: 0, effect: n, description: "Current circular progress value" },
    "data-ashlar-circular-progress-max": { type: "float", fallback: 100, min: 0, effect: n, description: "Maximum circular progress scale value" },
    "data-ashlar-circular-progress-label": { type: "string", effect: n, description: "Text label format or template inside circular progress" }
  }, d = "http://www.w3.org/2000/svg", c = 36, i = 16, o = 2 * Math.PI * i;
  function s(p) {
    return this.dom = p, this.svg = null, this.trackCircle = null, this.progressCircle = null, this.labelEl = null, u.call(this), m.call(this), this;
  }
  s.prototype.destroy = function() {
    this.dom[e] && (this.svg && this.svg.remove(), this.labelEl && this.labelEl.remove(), delete this.dom[e]);
  };
  function r(p, h) {
    const f = document.createElementNS(d, p);
    for (const [v, l] of Object.entries(h))
      f.setAttribute(v, l);
    return f;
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
      "stroke-dasharray": o,
      "stroke-dashoffset": o,
      transform: "rotate(-90 " + c / 2 + " " + c / 2 + ")"
    }), this.progressCircle.classList.add("ashlar-circular-progress__fill"), this.svg.appendChild(this.trackCircle), this.svg.appendChild(this.progressCircle), this.labelEl = document.createElement("strong"), this.labelEl.classList.add("ashlar-circular-progress__label"), this.dom.appendChild(this.svg), this.dom.appendChild(this.labelEl);
  }
  function m() {
    const p = this.dom.getAttribute("data-ashlar-circular-progress"), h = this.dom.getAttribute("data-ashlar-circular-progress-max"), f = Kr(p, h || 100), v = o - f.percentage / 100 * o;
    this.progressCircle.setAttribute("stroke-dashoffset", v);
    const l = this.dom.getAttribute("data-ashlar-circular-progress-label"), g = l !== null ? l : Math.round(f.percentage) + "%";
    this.labelEl.textContent = g, this.dom.setAttribute("role", "progressbar"), this.dom.setAttribute("aria-valuemin", String(f.min)), this.dom.setAttribute("aria-valuemax", String(f.max)), this.dom.setAttribute("aria-valuenow", String(f.clampedValue)), this.dom.setAttribute("aria-valuetext", g), I(this.dom, "ashlar-circular-progress:change", {
      target: this.dom,
      value: f.value,
      max: f.max,
      percentage: f.percentage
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
    "data-ashlar-sortable": { effect: c, type: "enum", values: ["enabled", "disabled"], fallback: "enabled", description: "Enables drag-and-drop item reordering or disables when set to disabled" },
    "data-ashlar-sortable-handle": { type: "marker", description: "Designates an element as the drag handle for its parent sortable item" }
  };
  function d(i) {
    this.dom = i, this.isEnabled = i.getAttribute(t) !== "disabled", this._dragging = null, i.setAttribute("aria-roledescription", "sortable list");
    const o = this;
    return this._onPointerDown = function(s) {
      o.isEnabled && o._handlePointerDown(s);
    }, i.addEventListener("pointerdown", this._onPointerDown), this._onHandleClick = function(s) {
      const r = s.target.closest("[" + n + "]");
      !r || !i.contains(r) || (s.preventDefault(), s.stopPropagation());
    }, i.addEventListener("click", this._onHandleClick, !0), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("pointerdown", this._onPointerDown), this.dom.removeEventListener("click", this._onHandleClick, !0), delete this.dom[e]);
  }, d.prototype._handlePointerDown = function(i) {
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
    const u = Array.from(this.dom.children).indexOf(s);
    if (G(this.dom, "ashlar-sortable:before-drag", {
      item: s,
      index: u
    }).defaultPrevented) return;
    i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation(), o.setPointerCapture(i.pointerId), this._dragging = s, s.classList.add("ashlar-sortable--dragging"), s.setAttribute("aria-grabbed", "true"), this.dom.classList.add("ashlar-sortable--active"), I(this.dom, "ashlar-sortable:drag-start", {
      item: s,
      index: u
    });
    const p = this;
    let h = null, f = null;
    const v = function(g) {
      f = g, !h && (h = requestAnimationFrame(function() {
        h = null, f && p._handlePointerMove(f);
      }));
    }, l = function(g) {
      h && (cancelAnimationFrame(h), h = null), p._handlePointerEnd(g), o.removeEventListener("pointermove", v), o.removeEventListener("pointerup", l), o.removeEventListener("pointercancel", l);
    };
    o.addEventListener("pointermove", v), o.addEventListener("pointerup", l), o.addEventListener("pointercancel", l);
  }, d.prototype._handlePointerMove = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const o = Array.from(this.dom.children), s = this._dragging;
    let r = null, u = null;
    for (let m = 0; m < o.length; m++) {
      const p = o[m];
      if (p === s) continue;
      const h = p.getBoundingClientRect(), f = h.top + h.height / 2;
      if (i.clientY >= h.top && i.clientY < f) {
        r = p, u = "before";
        break;
      } else if (i.clientY >= f && i.clientY <= h.bottom) {
        r = p, u = "after";
        break;
      }
    }
    if (!(this._lastDropTarget === r && this._lastDropPos === u)) {
      this._lastDropTarget && this._lastDropTarget !== r && this._lastDropTarget.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after"), this._lastDropTarget = r, this._lastDropPos = u;
      for (let m = 0; m < o.length; m++) {
        const p = o[m];
        p !== r && (p.classList.contains("ashlar-sortable--drop-before") && p.classList.remove("ashlar-sortable--drop-before"), p.classList.contains("ashlar-sortable--drop-after") && p.classList.remove("ashlar-sortable--drop-after"));
      }
      if (r) {
        const m = u === "before" ? "ashlar-sortable--drop-before" : "ashlar-sortable--drop-after", p = u === "before" ? "ashlar-sortable--drop-after" : "ashlar-sortable--drop-before";
        r.classList.contains(p) && r.classList.remove(p), r.classList.contains(m) || r.classList.add(m);
      }
    }
  }, d.prototype._handlePointerEnd = function(i) {
    if (!this._dragging) return;
    i && (i.preventDefault(), i.stopPropagation(), i.stopImmediatePropagation());
    const o = this._dragging, s = Array.from(this.dom.children), r = s.indexOf(o);
    let u = null, m = null;
    for (const p of s) {
      if (p.classList.contains("ashlar-sortable--drop-before")) {
        u = p, m = "before";
        break;
      }
      if (p.classList.contains("ashlar-sortable--drop-after")) {
        u = p, m = "after";
        break;
      }
    }
    this._lastDropTarget = null, this._lastDropPos = null;
    for (const p of s)
      p.classList.remove("ashlar-sortable--drop-before", "ashlar-sortable--drop-after");
    if (o.classList.remove("ashlar-sortable--dragging"), o.removeAttribute("aria-grabbed"), this.dom.classList.remove("ashlar-sortable--active"), u && u !== o) {
      m === "before" ? this.dom.insertBefore(o, u) : this.dom.insertBefore(o, u.nextElementSibling);
      const h = Array.from(this.dom.children).indexOf(o);
      I(this.dom, "ashlar-sortable:reordered", {
        item: o,
        oldIndex: r,
        newIndex: h
      });
    }
    this._dragging = null;
  };
  function c(i) {
    const o = i[e];
    if (!o) return;
    const s = i.getAttribute(t) !== "disabled";
    s !== o.isEnabled && (o.isEnabled = s, I(i, s ? "ashlar-sortable:enabled" : "ashlar-sortable:disabled", { target: i }));
  }
  z(t, e, d, "ashlar-sortable", {
    attributes: a
  });
})();
(function() {
  const t = "data-ashlar-picklist", e = "ashlarPicklist", n = "data-ashlar-picklist-list", a = "data-ashlar-picklist-max";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const d = {
    "data-ashlar-picklist": { type: "enum", values: ["enabled", "disabled"], fallback: "enabled", effect: o, description: "Controls enabled/disabled state of the dual-list picklist" },
    "data-ashlar-picklist-max": { type: "integer", fallback: 1 / 0, min: 1, effect: s, description: "Maximum selectable items in the selected list" },
    "data-ashlar-picklist-list": { type: "enum", values: ["available", "selected"], description: "Role marker for available or selected picklist columns" }
  };
  function c(r) {
    if (this.dom = r, this.isEnabled = r.getAttribute(t) !== "disabled", this.max = i(r), this.available = r.querySelector("[" + n + '="available"]'), this.selected = r.querySelector("[" + n + '="selected"]'), !this.available || !this.selected)
      return j("[ashlar-picklist] requires both [" + n + '="available"] and [' + n + '="selected"]', r), this;
    this._onChange = this._onChange.bind(this), r.addEventListener("change", this._onChange), this._initial = [];
    for (const u of [this.available, this.selected])
      for (const m of u.children)
        this._initial.push(m);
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
    for (let m = 0; m < r.length; m++)
      this._initial.includes(r[m]) || this._initial.push(r[m]);
    let u = 0;
    for (let m = 0; m < this._initial.length; m++) {
      const p = this._initial[m];
      if (!p.isConnected) continue;
      const h = p.querySelector('input[type="checkbox"]');
      if (!h) continue;
      let f;
      h.checked ? this.max === null || u < this.max ? (f = this.selected, u++) : (h.checked = !1, f = this.available) : f = this.available, f.appendChild(p);
    }
  }, c.prototype._onFormReset = function(r) {
    const u = this;
    setTimeout(function() {
      u._destroyed || r.defaultPrevented || u.sync();
    }, 0);
  }, c.prototype._onChange = function(r) {
    const u = r.target.closest('input[type="checkbox"]');
    if (!u) return;
    const m = u.closest("li");
    if (!m) return;
    const p = m.parentElement;
    if (p !== this.available && p !== this.selected) return;
    if (!this.isEnabled) {
      u.checked = !u.checked;
      return;
    }
    const h = u.checked ? this.selected : this.available;
    if (p === h) return;
    if (h === this.selected && this.max !== null && this.selected.children.length >= this.max) {
      u.checked = !u.checked, I(this.dom, "ashlar-picklist:max-reached", {
        max: this.max,
        item: m,
        checkbox: u,
        count: this.selected.children.length
      });
      return;
    }
    const f = { item: m, from: p, to: h, checkbox: u };
    if (G(this.dom, "ashlar-picklist:before-move", f).defaultPrevented) {
      u.checked = !u.checked;
      return;
    }
    const v = document.activeElement === u;
    h.appendChild(m), v && u.focus(), I(this.dom, "ashlar-picklist:move", f);
  };
  function i(r) {
    const u = r.getAttribute(a);
    if (u === null || u === "") return null;
    const m = parseInt(u, 10);
    return isNaN(m) || m < 0 ? null : m;
  }
  function o(r) {
    const u = r[e];
    if (!u) return;
    const m = r.getAttribute(t) !== "disabled";
    m !== u.isEnabled && (u.isEnabled = m, I(r, m ? "ashlar-picklist:enabled" : "ashlar-picklist:disabled", { target: r }));
  }
  function s(r) {
    const u = r[e];
    u && (u.max = i(r));
  }
  z(t, e, c, "ashlar-picklist", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-confirm", e = "ashlarConfirm", n = "data-ashlar-confirm-state", a = "data-ashlar-confirm-announcer";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function c(m, p, h) {
    return m.getAttribute(p) || h;
  }
  function i(m, p, h) {
    const f = parseFloat(m.getAttribute(p));
    return isNaN(f) || f <= 0 ? h : f;
  }
  function o(m) {
    const p = document.createElement("span");
    return p.setAttribute(a, ""), p.setAttribute("role", "alert"), p.textContent = m, p;
  }
  const s = {
    "data-ashlar-confirm": { prop: "confirmText", type: "string", read: c, fallback: "Confirm?", description: "Prompt text or confirmation action trigger" },
    "data-ashlar-confirm-timeout": { prop: "timeout", type: "float", read: i, fallback: 3, min: 0.1, description: "Confirmation timeout in seconds before reverting" },
    "data-ashlar-confirm-state": { prop: "confirming", type: "enum", values: ["confirming"], read: (m, p) => m.getAttribute(p) === "confirming", description: 'Active confirmation state marker on button ("confirming")' }
  }, r = J(s);
  function u(m) {
    this.dom = m, X(this, m, r), this.revertTimer = null, this._submitted = !1, this.idleEl = m.querySelector("[data-ashlar-confirm-idle]"), this.activeEl = m.querySelector("[data-ashlar-confirm-active]"), this.isTwoElementMode = !!(this.idleEl || this.activeEl), this.originalText = this.isTwoElementMode ? "" : m.textContent.trim();
    const p = this;
    return this._onClick = function(h) {
      if (!Dt(h))
        if (!p.confirming)
          h.preventDefault(), h.stopImmediatePropagation(), p._enterConfirm();
        else {
          if (p._submitted) return;
          p._submitted = !0, p._reset();
        }
    }, m.addEventListener("click", this._onClick), this;
  }
  u.prototype._enterConfirm = function() {
    if (this.dom.setAttribute(n, "confirming"), this.originalAriaLabel = this.dom.getAttribute("aria-label"), this.originalAriaLive = this.dom.getAttribute("aria-live"), this.isTwoElementMode) {
      this.idleEl && this.idleEl.setAttribute("hidden", "true"), this.activeEl && this.activeEl.removeAttribute("hidden");
      const m = this.activeEl ? this.activeEl.textContent.trim() : "";
      m && (this.dom.setAttribute("aria-label", m), this.dom.setAttribute("aria-live", "polite"));
    } else {
      const m = this.dom.querySelector("svg.ashlar-icon use");
      m && this.originalText === "" ? (this.isIconButton = !0, this.originalIconHref = m.getAttribute("href"), m.setAttribute("href", "#ashlar-icon-check"), this.dom.setAttribute("aria-label", this.confirmText), this.dom.appendChild(o(this.confirmText))) : this.dom.textContent = this.confirmText;
    }
    this._startTimer(), I(this.dom, "ashlar-confirm:waiting", { target: this.dom });
  }, u.prototype._startTimer = function() {
    this.revertTimer && clearTimeout(this.revertTimer);
    const m = this, p = this.timeout * 1e3;
    this.revertTimer = setTimeout(function() {
      m._reset();
    }, p);
  }, u.prototype._reset = function() {
    if (this._submitted = !1, this.dom.removeAttribute(n), this.isTwoElementMode)
      this.idleEl && this.idleEl.removeAttribute("hidden"), this.activeEl && this.activeEl.setAttribute("hidden", "true");
    else if (this.isIconButton) {
      const m = this.dom.querySelector("svg.ashlar-icon use");
      m && this.originalIconHref && m.setAttribute("href", this.originalIconHref);
      const p = this.dom.querySelector("[" + a + "]");
      p && p.remove(), this.isIconButton = !1, this.originalIconHref = null;
    } else
      this.dom.textContent = this.originalText;
    this.originalAriaLabel !== null && this.originalAriaLabel !== void 0 ? this.dom.setAttribute("aria-label", this.originalAriaLabel) : this.dom.removeAttribute("aria-label"), this.originalAriaLabel = null, this.originalAriaLive !== null && this.originalAriaLive !== void 0 ? this.dom.setAttribute("aria-live", this.originalAriaLive) : this.dom.removeAttribute("aria-live"), this.originalAriaLive = null, this.revertTimer && (clearTimeout(this.revertTimer), this.revertTimer = null);
  }, u.prototype.destroy = function() {
    this.dom[e] && (this.confirming && this._reset(), this.dom.removeEventListener("click", this._onClick), delete this.dom[e]);
  }, z(t, e, u, "ashlar-confirm", {
    attributes: s
  });
})();
function tr(t) {
  return typeof t == "string" && (t.indexOf("{index}") !== -1 || t.indexOf("{index1}") !== -1);
}
function pe(t, e) {
  if (typeof t != "string") return "";
  const n = Math.max(0, Math.floor(Number(e) || 0));
  return t.replaceAll("{index1}", String(n + 1)).replaceAll("{index}", String(n));
}
function ji(t, e) {
  const n = typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : 0;
  let a = typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1 / 0;
  return Number.isFinite(a) && a < n && (a = n), { min: n, max: a };
}
function er(t, e) {
  return t < e;
}
function nr(t, e) {
  return t > e;
}
function Wi(t, e = 0) {
  let n = -1;
  if (Array.isArray(t)) {
    const d = /\[(\d+)\]/g;
    for (let c = 0; c < t.length; c++) {
      const i = t[c];
      if (typeof i != "string") continue;
      d.lastIndex = 0;
      let o;
      for (; (o = d.exec(i)) !== null; ) {
        const s = parseInt(o[1], 10);
        s > n && (n = s);
      }
    }
  }
  const a = Math.max(0, Math.floor(Number(e) || 0));
  return n >= 0 ? Math.max(n + 1, a) : a;
}
function Vi(t) {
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
function Gi(t) {
  if (typeof t != "string" || !t) return "";
  const e = t.match(/\[([^\]]*)\]/g);
  if (!e || e.length === 0) return t;
  for (let a = e.length - 1; a >= 0; a--) {
    const d = e[a].slice(1, -1);
    if (d !== "" && !/^\d+$/.test(d))
      return d;
  }
  const n = t.indexOf("[");
  return n > 0 ? t.slice(0, n) : t;
}
function $i(t, e, n) {
  if (typeof t != "string" || e === n) return t || "";
  const a = "[" + e + "]", d = t.indexOf(a);
  return d === -1 ? t : t.slice(0, d) + "[" + n + "]" + t.slice(d + a.length);
}
(function() {
  const t = "data-ashlar-repeater", e = "ashlarRepeater", n = "data-ashlar-repeater-list", a = "data-ashlar-repeater-item", d = "data-ashlar-repeater-add", c = "data-ashlar-repeater-add-for", i = "data-ashlar-repeater-remove";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const o = {
    "data-ashlar-repeater": { prop: "templateName", type: "string", fallback: "", description: "Mounts dynamic row repeater on container; optional value names the template and ashlar-fill array field key" },
    "data-ashlar-repeater-min": { prop: "_minRaw", type: "integer", fallback: 0, min: 0, effect: m, description: "Minimum number of rows; blocks removal below this count and auto-seeds rows on init when empty" },
    "data-ashlar-repeater-max": { prop: "_maxRaw", type: "integer", fallback: 1 / 0, min: 1, effect: m, description: "Maximum number of rows allowed; disables add triggers once reached" },
    "data-ashlar-repeater-reindex": { prop: "reindex", type: "boolean", fallback: !1, description: "When enabled, sequentially re-numbers indexed field attributes after remove or reorder" },
    "data-ashlar-repeater-list": { type: "marker", description: "List container element (e.g. <ul> or <ol>) where repeated items are appended" },
    "data-ashlar-repeater-item": { type: "marker", description: "Marks an individual repeated row element inside the repeater list" },
    "data-ashlar-repeater-add": { type: "trigger", description: "Button trigger inside the repeater root that appends a new row from the template" },
    "data-ashlar-repeater-add-for": { type: "string", description: "External button trigger referencing a repeater container by element ID" },
    "data-ashlar-repeater-remove": { type: "trigger", description: "Button trigger inside a repeated row that removes its owning item" }
  }, s = J(o), r = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)';
  function u(p) {
    this.dom = p, X(this, p, s), this._destroyed = !1, this._attrTemplates = /* @__PURE__ */ new WeakMap(), this._textTemplates = /* @__PURE__ */ new WeakMap(), this._itemIndices = /* @__PURE__ */ new WeakMap(), this._triggerSnapshots = /* @__PURE__ */ new Map(), this.listEl = this._resolveList(), this._nextIndex = this._detectInitialNextIndex();
    const h = this;
    return this._onClick = function(f) {
      if (Dt(f)) return;
      const v = f.target.closest("[" + d + "]");
      if (v && h._ownsElement(v)) {
        if (v.disabled) return;
        f.preventDefault(), h.add(null, { focus: !0 });
        return;
      }
      const l = f.target.closest("[" + i + "]");
      if (l && h._ownsElement(l)) {
        if (l.disabled) return;
        f.preventDefault();
        const g = h._resolveItemFromDescendant(l);
        g && h.remove(g, { focusNeighbor: !0 });
      }
    }, p.addEventListener("click", this._onClick), this._onRequestAdd = function(f) {
      if (f.target !== h.dom) return;
      const v = f.detail || {};
      h.add(v.values !== void 0 ? v.values : null, {
        focus: !!v.focus
      });
    }, this._onRequestRemove = function(f) {
      if (f.target !== h.dom || !f.detail) return;
      const v = f.detail.item !== void 0 ? f.detail.item : f.detail.index;
      v != null && h.remove(v, { focusNeighbor: !!f.detail.focusNeighbor });
    }, p.addEventListener("ashlar-repeater:request-add", this._onRequestAdd), p.addEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this._onReordered = function(f) {
      f.target === h.listEl && (h.reindex && h._reindexItems(), h._syncControls());
    }, this.listEl.addEventListener("ashlar-sortable:reordered", this._onReordered), this._onFill = function(f) {
      if (f.target === h.dom) {
        h._handleFill(f.detail);
        return;
      }
      h._form && f.target === h._form && !h.dom.hasAttribute("data-ashlar-fillable") && h._handleFill(f.detail);
    }, p.addEventListener("ashlar-fill", this._onFill), this._form = p.closest("form"), this._form && this._form !== p && this._form.addEventListener("ashlar-fill", this._onFill), this._ensureMin(), this._syncControls(), this;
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
  }), u.prototype._ownsElement = function(p) {
    return !!p && p.closest("[" + t + "]") === this.dom;
  }, u.prototype._getBounds = function() {
    return ji(this._minRaw, this._maxRaw);
  }, u.prototype._resolveList = function() {
    const p = this.dom.querySelectorAll("[" + n + "]");
    for (let h = 0; h < p.length; h++)
      if (this._ownsElement(p[h])) return p[h];
    return this.dom;
  }, u.prototype._getItems = function() {
    const p = this.listEl.children, h = [], f = this.listEl === this.dom;
    for (let v = 0; v < p.length; v++) {
      const l = p[v];
      l.tagName !== "TEMPLATE" && (f && !l.hasAttribute(a) || h.push(l));
    }
    return h;
  }, u.prototype._resolveItemFromDescendant = function(p) {
    let h = p;
    for (; h && h.parentElement !== this.listEl; )
      h = h.parentElement;
    return !h || h.parentElement !== this.listEl || h.tagName === "TEMPLATE" || this.listEl === this.dom && !h.hasAttribute(a) ? null : h;
  }, u.prototype._detectInitialNextIndex = function() {
    const p = this._getItems(), h = [];
    for (let f = 0; f < p.length; f++) {
      const v = p[f];
      v.hasAttribute(a) || v.setAttribute(a, "");
      const l = v.querySelectorAll("[name]");
      for (let g = 0; g < l.length; g++) {
        const A = l[g].getAttribute("name");
        A && h.push(A);
      }
      this._itemIndices.set(v, f);
    }
    return Wi(h, p.length);
  }, u.prototype._cloneRow = function() {
    const p = this.templateName;
    if (p) {
      const f = this.dom.querySelectorAll('template[data-ashlar-template="' + p + '"]');
      for (let v = 0; v < f.length; v++)
        if (this._ownsElement(f[v]))
          return f[v].content.cloneNode(!0);
      return rt(this.dom, p, "ashlar-repeater");
    }
    const h = this.dom.querySelectorAll("template");
    for (let f = 0; f < h.length; f++)
      if (this._ownsElement(h[f]))
        return h[f].content.cloneNode(!0);
    return xe() && j("[ashlar-repeater] No <template> found for repeater", this.dom), null;
  }, u.prototype._applyTokens = function(p, h) {
    const f = Array.from(p.querySelectorAll("*"));
    f.unshift(p);
    for (let v = 0; v < f.length; v++) {
      const l = f[v], g = l.attributes;
      let A = null;
      for (let S = 0; S < g.length; S++) {
        const C = g[S];
        tr(C.value) && (A || (A = /* @__PURE__ */ new Map()), A.set(C.name, C.value), l.setAttribute(C.name, pe(C.value, h)));
      }
      A && this._attrTemplates.set(l, A), l.id && (!A || !A.has("id")) && document.getElementById(l.id) && l.removeAttribute("id");
    }
    if (typeof document.createTreeWalker == "function") {
      const v = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      for (; v.nextNode(); ) {
        const l = v.currentNode;
        tr(l.textContent) && (this._textTemplates.set(l, l.textContent), l.textContent = pe(l.textContent, h));
      }
    }
    this._itemIndices.set(p, h);
  }, u.prototype._populateRow = function(p, h) {
    if (h == null) return;
    const f = p.querySelectorAll("input, textarea, select");
    if (typeof h != "object") {
      for (let v = 0; v < f.length; v++) {
        const l = f[v];
        if (!(l.type === "hidden" || l.type === "button" || l.type === "submit" || l.type === "file")) {
          l.type === "checkbox" ? l.checked = be(h) : l.value = String(h);
          break;
        }
      }
      return;
    }
    for (let v = 0; v < f.length; v++) {
      const l = f[v];
      if (l.type === "button" || l.type === "submit" || l.type === "file") continue;
      const g = l.getAttribute("data-ashlar-fill-as");
      let A = null;
      if (g && g in h)
        A = g;
      else if (l.name && l.name in h)
        A = l.name;
      else if (l.name) {
        const C = Gi(l.name);
        C && C in h && (A = C);
      }
      if (A === null) continue;
      const S = h[A];
      if (l.type === "checkbox")
        Array.isArray(S) ? l.checked = S.indexOf(l.value) !== -1 : l.checked = be(S);
      else if (l.type === "radio")
        l.checked = l.value === String(S);
      else if (l.type === "select-multiple" && Array.isArray(S))
        for (let C = 0; C < l.options.length; C++)
          l.options[C].selected = S.indexOf(l.options[C].value) !== -1;
      else
        l.value = S == null ? "" : String(S), l.tagName === "SELECT" && S != null && l.setAttribute("data-ashlar-value", String(S));
    }
    it(p, h);
  }, u.prototype._reindexItems = function() {
    const p = this._getItems();
    for (let h = 0; h < p.length; h++) {
      const f = p[h], v = this._itemIndices.has(f) ? this._itemIndices.get(f) : h, l = Array.from(f.querySelectorAll("*"));
      l.unshift(f);
      for (let g = 0; g < l.length; g++) {
        const A = l[g], S = this._attrTemplates.get(A);
        if (S)
          S.forEach(function(C, q) {
            A.setAttribute(q, pe(C, h));
          });
        else if (v !== h) {
          const C = A.getAttribute("name");
          C && C.indexOf("[" + v + "]") !== -1 && A.setAttribute("name", $i(C, v, h));
        }
      }
      if (typeof document.createTreeWalker == "function") {
        const g = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        for (; g.nextNode(); ) {
          const A = g.currentNode, S = this._textTemplates.get(A);
          S !== void 0 && (A.textContent = pe(S, h));
        }
      }
      this._itemIndices.set(f, h);
    }
    this._nextIndex = p.length, I(this.dom, "ashlar-repeater:reindexed", {
      target: this.dom,
      count: p.length
    });
  }, u.prototype._getAddTriggers = function() {
    const p = [], h = this.dom.querySelectorAll("[" + d + "]");
    for (let f = 0; f < h.length; f++)
      this._ownsElement(h[f]) && p.push(h[f]);
    if (this.dom.id) {
      const f = window.CSS && CSS.escape ? CSS.escape(this.dom.id) : this.dom.id, v = document.querySelectorAll("[" + c + '="' + f + '"]');
      for (let l = 0; l < v.length; l++)
        p.push(v[l]);
    }
    return p;
  }, u.prototype._snapshotTrigger = function(p) {
    this._triggerSnapshots.has(p) || this._triggerSnapshots.set(p, {
      disabled: p.disabled,
      ariaDisabled: p.getAttribute("aria-disabled")
    });
  }, u.prototype._restoreTrigger = function(p) {
    const h = this._triggerSnapshots.get(p);
    h && (p.disabled = h.disabled, h.ariaDisabled !== null ? p.setAttribute("aria-disabled", h.ariaDisabled) : p.removeAttribute("aria-disabled"), this._triggerSnapshots.delete(p));
  }, u.prototype._syncControls = function() {
    const p = this._getBounds(), h = this._getItems(), f = h.length, v = er(f, p.max), l = nr(f, p.min), g = this._getAddTriggers();
    for (let A = 0; A < g.length; A++) {
      const S = g[A];
      this._snapshotTrigger(S), S.disabled = !v, v ? S.removeAttribute("aria-disabled") : S.setAttribute("aria-disabled", "true");
    }
    for (let A = 0; A < h.length; A++) {
      const S = h[A].querySelectorAll("[" + i + "]");
      for (let C = 0; C < S.length; C++) {
        const q = S[C];
        this._ownsElement(q) && (this._snapshotTrigger(q), q.disabled = !l, l ? q.removeAttribute("aria-disabled") : q.setAttribute("aria-disabled", "true"));
      }
    }
  }, u.prototype._ensureMin = function() {
    const p = this._getBounds();
    let h = p.min;
    for (; this._getItems().length < p.min && h-- > 0 && this.add(null, { focus: !1, _silent: !0 }); )
      ;
  }, u.prototype._handleFill = function(p) {
    if (p == null) {
      this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0, this._ensureMin(), this._syncControls();
      return;
    }
    const h = this.templateName;
    if (!h || !(h in p)) return;
    const f = Vi(p[h]);
    if (f === null) return;
    this.clear({ force: !0, _silent: !0 }), this._nextIndex = 0;
    const v = this._getBounds(), l = Math.min(f.length, v.max);
    for (let g = 0; g < l; g++)
      this.add(f[g], { focus: !1 });
    this._ensureMin(), this._syncControls();
  }, u.prototype._focusFirstControl = function(p) {
    if (!p) return;
    const h = p.querySelector(r);
    h && typeof h.focus == "function" && h.focus();
  }, u.prototype._focusAfterRemove = function(p) {
    const h = this._getItems();
    if (h.length > 0) {
      const v = h[Math.min(p, h.length - 1)], l = v.querySelector(r) || v.querySelector("[" + i + "]:not(:disabled)");
      if (l && typeof l.focus == "function") {
        l.focus();
        return;
      }
    }
    const f = this._getAddTriggers();
    for (let v = 0; v < f.length; v++)
      if (!f[v].disabled && typeof f[v].focus == "function") {
        f[v].focus();
        return;
      }
  }, u.prototype.add = function(p, h) {
    if (this._destroyed) return null;
    const f = h || {}, v = this._getBounds(), l = this._getItems().length;
    if (!er(l, v.max))
      return I(this.dom, "ashlar-repeater:max-reached", {
        target: this.dom,
        max: v.max,
        count: l
      }), null;
    const g = this.reindex ? l : this._nextIndex;
    if (!f._silent && G(this.dom, "ashlar-repeater:before-add", {
      target: this.dom,
      index: g,
      count: l
    }).defaultPrevented)
      return null;
    const A = this._cloneRow();
    if (!A) return null;
    const S = A.firstElementChild;
    return S ? (S.hasAttribute(a) || S.setAttribute(a, ""), this._applyTokens(S, g), this._populateRow(S, p), this.listEl.appendChild(S), this._nextIndex = Math.max(this._nextIndex + 1, g + 1), this._syncControls(), f.focus && this._focusFirstControl(S), f._silent || I(this.dom, "ashlar-repeater:added", {
      target: this.dom,
      item: S,
      index: g,
      count: this._getItems().length
    }), S) : null;
  }, u.prototype.remove = function(p, h) {
    if (this._destroyed) return !1;
    const f = h || {}, v = this._getBounds(), l = this._getItems();
    let g = null, A = -1;
    if (typeof p == "number" ? (A = p, g = l[A] || null) : (g = p, A = l.indexOf(g)), !g || A === -1) return !1;
    if (!f.force && !nr(l.length, v.min))
      return I(this.dom, "ashlar-repeater:min-reached", {
        target: this.dom,
        min: v.min,
        count: l.length
      }), !1;
    const S = this._itemIndices.has(g) ? this._itemIndices.get(g) : A;
    if (!f._silent && G(this.dom, "ashlar-repeater:before-remove", {
      target: this.dom,
      item: g,
      index: S,
      count: l.length
    }).defaultPrevented)
      return !1;
    const C = !!(document.activeElement && g.contains(document.activeElement));
    return g.parentNode && g.parentNode.removeChild(g), this.reindex && !f._skipReindex && this._reindexItems(), this._syncControls(), f.focusNeighbor && C && this._focusAfterRemove(A), f._silent || I(this.dom, "ashlar-repeater:removed", {
      target: this.dom,
      item: g,
      index: S,
      count: this._getItems().length
    }), !0;
  }, u.prototype.clear = function(p) {
    if (this._destroyed) return;
    const h = p || {}, f = this._getItems();
    for (let v = f.length - 1; v >= 0 && this.remove(f[v], {
      force: !!h.force,
      _silent: !!h._silent,
      _skipReindex: !0
    }); v--)
      ;
    this.reindex && !h._silent && this._reindexItems(), this._syncControls();
  }, u.prototype.destroy = function() {
    if (this.dom[e]) {
      this._destroyed = !0, this.dom.removeEventListener("click", this._onClick), this.dom.removeEventListener("ashlar-repeater:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-repeater:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.listEl.removeEventListener("ashlar-sortable:reordered", this._onReordered), this._form && this._form !== this.dom && this._form.removeEventListener("ashlar-fill", this._onFill);
      for (const p of Array.from(this._triggerSnapshots.keys()))
        this._restoreTrigger(p);
      this._triggerSnapshots.clear(), delete this.dom[e];
    }
  };
  function m(p) {
    const h = p[e];
    h && (h._ensureMin(), h._syncControls());
  }
  typeof document < "u" && document.addEventListener("click", function(p) {
    if (Dt(p)) return;
    const h = p.target.closest("[" + c + "]");
    if (!h || h.disabled) return;
    const f = h.getAttribute(c);
    if (!f) return;
    const v = document.getElementById(f);
    v && (p.preventDefault(), I(v, "ashlar-repeater:request-add", { focus: !0 }));
  }), z(t, e, u, "ashlar-repeater", {
    attributes: o
  });
})();
function Qi(t, e, n = "") {
  return !t || !e ? "" : n ? `${n}[trans][${e}][${t}]` : `trans[${e}][${t}]`;
}
function Xi(t, e) {
  return (t || "{lang} translation").replaceAll("{lang}", e || "");
}
function Ji(t, e) {
  return (t || "Remove {lang}").replaceAll("{lang}", e || "");
}
function rr(t, e = {}) {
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
      const d = new Intl.DisplayNames(n ? [n] : void 0, {
        type: "language",
        fallback: "none"
      }).of(t);
      if (d) return d;
    } catch {
    }
  return t;
}
function Yi(t, e, n = "") {
  if (!t || typeof t != "object") return [];
  const a = e instanceof Set ? e : new Set(e || []), d = (n || "").toLowerCase().trim(), c = [];
  for (const [i, o] of Object.entries(t)) {
    const s = i.toLowerCase().trim();
    !a.has(i) && !a.has(s) && (!d || s !== d) && c.push([i, o]);
  }
  return c;
}
function Zi(t, e, n = "") {
  if (!t || typeof t != "object" || !e) return "";
  if (n) {
    const a = n.replace(/\]/g, "").split("[").filter(Boolean);
    let d = t;
    for (let o = 0; o < a.length; o++) {
      if (d == null || typeof d != "object") {
        d = void 0;
        break;
      }
      d = d[a[o]];
    }
    if (d && typeof d == "object" && d[e] !== void 0 && d[e] !== null)
      return String(d[e]);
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
    "data-ashlar-translations-locales": { prop: "_localesRaw", read: wn, type: "json", fallback: null, description: "JSON dictionary of supported locale codes and display labels" },
    "data-ashlar-translations-dict": { type: "string", description: "Dictionary key prefix mapping for translatable labels" },
    "data-ashlar-translations-menu": { type: "marker", description: "Menu container holding available language items" },
    "data-ashlar-translations-active": { type: "marker", description: "Container holding active language badge tags" },
    "data-ashlar-translations-add": { type: "trigger", description: "Trigger button to open translation language menu" },
    "data-ashlar-translations-lang": { type: "string", description: "Language code associated with active language badge or menu item" },
    "data-ashlar-translations-prefix": { type: "string", description: "Prefix format pattern for nested translatable field names" },
    "data-ashlar-translatable": { type: "string", description: "Marks form control container as translatable, value is field name" },
    "data-ashlar-translatable-lang": { type: "string", description: "Language code assigned to specific translatable input instance" }
  }, a = J(n);
  function d(c) {
    this.dom = c, X(this, c, a), this.dict = yn(c, "data-ashlar-translations-dict"), this.locale = Z(c), this.activeLanguages = /* @__PURE__ */ new Set(), this._clonedFields = /* @__PURE__ */ new Set(), this._flaggedOriginals = /* @__PURE__ */ new Set(), this._triggerHiddenSnapshots = /* @__PURE__ */ new WeakMap(), this.badgesEl = c.querySelector("[data-ashlar-translations-active]"), this.menuEl = c.querySelector("[data-ashlar-translations-menu]") || c.querySelector("[data-ashlar-dropdown] > [data-ashlar-toggle]"), this.locales = rr(this._localesRaw, {}), this._applyDefaultLang();
    const i = this;
    return this.menuEl && (this._boundMenuClick = function(o) {
      if (Dt(o)) return;
      const s = o.target.closest("button[data-ashlar-translations-lang]");
      if (!s || !i.menuEl.contains(s)) return;
      o.preventDefault(), o.stopPropagation();
      const r = s.getAttribute("data-ashlar-translations-lang");
      i.menuEl.getAttribute("data-ashlar-toggle") === "open" && i.menuEl.setAttribute("data-ashlar-toggle", "close"), r && i.addLanguage(r);
    }, this.menuEl.addEventListener("click", this._boundMenuClick)), this.badgesEl && (this._boundBadgesClick = function(o) {
      if (Dt(o)) return;
      const s = o.target.closest("button");
      if (!s || !i.badgesEl.contains(s)) return;
      const r = s.closest("[data-ashlar-translations-lang]"), u = r ? r.getAttribute("data-ashlar-translations-lang") : null;
      u && (o.preventDefault(), o.stopPropagation(), i.removeLanguage(u));
    }, this.badgesEl.addEventListener("click", this._boundBadgesClick)), this._updateDropdown(), this._onRequestAdd = function(o) {
      o.detail && o.detail.lang && i.addLanguage(o.detail.lang, o.detail.values);
    }, this._onRequestRemove = function(o) {
      o.detail && o.detail.lang && i.removeLanguage(o.detail.lang);
    }, c.addEventListener("ashlar-translations:request-add", this._onRequestAdd), c.addEventListener("ashlar-translations:request-remove", this._onRequestRemove), this._onFill = function(o) {
      if (o.target !== i.dom || (i._clearLanguages(), !o.detail)) return;
      const s = rr(o.detail.trans);
      for (const r of Object.keys(s))
        i.addLanguage(r, s[r]);
    }, c.addEventListener("ashlar-fill", this._onFill), this._detectExisting(), this;
  }
  d.prototype._applyDefaultLangToWrapper = function(c) {
    if (!this.defaultLang || !c) return;
    const i = c.querySelectorAll("input:not([data-ashlar-translatable-lang]), textarea:not([data-ashlar-translatable-lang]), select:not([data-ashlar-translatable-lang])");
    for (const o of i)
      o.setAttribute("data-ashlar-translatable-lang", this.defaultLang), this._flaggedOriginals.add(o);
  }, d.prototype._applyDefaultLang = function() {
    if (!this.defaultLang) return;
    const c = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of c)
      this._applyDefaultLangToWrapper(i);
  }, d.prototype._cloneForWrapper = function(c, i, o) {
    if (!c || !i || c.querySelector('[data-ashlar-translatable-lang="' + i + '"]')) return;
    const s = c.getAttribute("data-ashlar-translatable"), r = c.getAttribute("data-ashlar-translations-prefix") || "", u = c.querySelector('[data-ashlar-translatable-lang="' + this.defaultLang + '"]') || c.querySelector("input, textarea, select");
    if (!u) return;
    const m = Ge(i, this.locales, this.locale), p = this.dict && this.dict.placeholder || this.placeholderLabel, h = Xi(p, m), f = u.cloneNode(u.tagName === "SELECT");
    f.name = Qi(s, i, r), f.value = o ? Zi(o, s, r) : "", f.removeAttribute("id"), "placeholder" in f && (f.placeholder = h), f.setAttribute("aria-label", h), f.setAttribute("data-ashlar-translatable-lang", i);
    const v = c.querySelectorAll("[data-ashlar-translatable-lang]"), l = v.length > 0 ? v[v.length - 1] : u;
    l.parentNode.insertBefore(f, l.nextSibling), this._clonedFields.add(f);
  }, d.prototype._syncWrapper = function(c) {
    if (c) {
      this._applyDefaultLangToWrapper(c);
      for (const i of this.activeLanguages)
        this._cloneForWrapper(c, i, null);
    }
  }, d.prototype._onSubtreeChange = function(c) {
    if (!(!c || !c.addedNodes || !c.addedNodes.length))
      for (let i = 0; i < c.addedNodes.length; i++) {
        const o = c.addedNodes[i];
        if (o.nodeType === 1 && (o.matches && o.matches("[data-ashlar-translatable]") && this._syncWrapper(o), o.querySelectorAll)) {
          const s = o.querySelectorAll("[data-ashlar-translatable]");
          for (let r = 0; r < s.length; r++)
            this._syncWrapper(s[r]);
        }
      }
  }, d.prototype._detectExisting = function() {
    const c = this.dom.querySelectorAll("[data-ashlar-translatable-lang]");
    for (const i of c) {
      const o = i.getAttribute("data-ashlar-translatable-lang");
      o && o !== this.defaultLang && this.activeLanguages.add(o);
    }
    this.activeLanguages.size > 0 && (this._updateBadges(), this._updateDropdown());
  }, d.prototype._updateDropdown = function() {
    if (!this.menuEl) return;
    this.menuEl.textContent = "";
    const c = Yi(this.locales, this.activeLanguages, this.defaultLang);
    for (let o = 0; o < c.length; o++) {
      const [s, r] = c[o], u = rt(this.dom, "ashlar-translations-menu-item") || ye("ashlar-translations-menu-item", "ashlar-translations");
      if (!u) return;
      const m = u.querySelector("[data-ashlar-translations-lang]");
      m && (m.setAttribute("data-ashlar-translations-lang", s), m.textContent = r, this.menuEl.appendChild(u));
    }
    const i = this.dom.querySelector("[data-ashlar-translations-add]");
    i && (this._triggerHiddenSnapshots.has(i) || this._triggerHiddenSnapshots.set(i, i.hidden), i.hidden = c.length === 0);
  }, d.prototype._updateBadges = function() {
    if (!this.badgesEl) return;
    this.badgesEl.textContent = "";
    const c = this, i = this.dict && this.dict["remove-label"] || this.removeLabel;
    this.activeLanguages.forEach(function(o) {
      const s = rt(c.dom, "ashlar-translations-badge") || ye("ashlar-translations-badge", "ashlar-translations");
      if (!s) return;
      const r = s.querySelector("[data-ashlar-translations-lang]");
      if (!r) return;
      r.setAttribute("data-ashlar-translations-lang", o);
      const u = Ge(o, c.locales, c.locale), m = r.querySelector("span");
      m && (m.textContent = u);
      const p = r.querySelector("button");
      p && p.setAttribute("aria-label", Ji(i, u)), c.badgesEl.appendChild(s);
    });
  }, d.prototype._removeLanguageFields = function(c) {
    const i = this.dom.querySelectorAll('[data-ashlar-translatable-lang="' + c + '"]');
    for (const o of i)
      this._clonedFields.delete(o), o.parentNode.removeChild(o);
    this.activeLanguages.delete(c);
  }, d.prototype._clearLanguages = function() {
    for (const c of Array.from(this.activeLanguages))
      this._removeLanguageFields(c);
    this._updateDropdown(), this._updateBadges();
  }, d.prototype.addLanguage = function(c, i) {
    if (!c || c === this.defaultLang || this.activeLanguages.has(c)) return;
    const o = Ge(c, this.locales, this.locale);
    if (G(this.dom, "ashlar-translations:before-add", {
      target: this.dom,
      lang: c,
      langName: o
    }).defaultPrevented) return;
    this.activeLanguages.add(c), i = i || {};
    const r = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const u of r)
      this._cloneForWrapper(u, c, i);
    this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:added", {
      target: this.dom,
      lang: c,
      langName: o
    });
  }, d.prototype.sync = function() {
    const c = this.dom.querySelectorAll("[data-ashlar-translatable]");
    for (const i of c)
      this._syncWrapper(i);
  }, d.prototype.removeLanguage = function(c) {
    !c || c === this.defaultLang || !this.activeLanguages.has(c) || G(this.dom, "ashlar-translations:before-remove", {
      target: this.dom,
      lang: c
    }).defaultPrevented || (this._removeLanguageFields(c), this._updateDropdown(), this._updateBadges(), I(this.dom, "ashlar-translations:removed", {
      target: this.dom,
      lang: c
    }));
  }, d.prototype.getActiveLanguages = function() {
    return new Set(this.activeLanguages);
  }, d.prototype.hasLanguage = function(c) {
    return this.activeLanguages.has(c);
  }, d.prototype.destroy = function() {
    if (!this.dom[e]) return;
    for (const i of this._clonedFields)
      i.parentNode && i.parentNode.removeChild(i);
    this._clonedFields.clear();
    for (const i of this._flaggedOriginals)
      i.removeAttribute("data-ashlar-translatable-lang");
    this._flaggedOriginals.clear(), this.badgesEl && (this.badgesEl.textContent = "", this._boundBadgesClick && (this.badgesEl.removeEventListener("click", this._boundBadgesClick), this._boundBadgesClick = null)), this.menuEl && (this.menuEl.textContent = "", this._boundMenuClick && (this.menuEl.removeEventListener("click", this._boundMenuClick), this._boundMenuClick = null));
    const c = this.dom.querySelector("[data-ashlar-translations-add]");
    c && this._triggerHiddenSnapshots.has(c) && (c.hidden = this._triggerHiddenSnapshots.get(c), this._triggerHiddenSnapshots.delete(c)), this.dom.removeEventListener("ashlar-translations:request-add", this._onRequestAdd), this.dom.removeEventListener("ashlar-translations:request-remove", this._onRequestRemove), this.dom.removeEventListener("ashlar-fill", this._onFill), this.activeLanguages.clear(), delete this.dom[e];
  }, z(t, e, d, "ashlar-translations", {
    attributes: n,
    onSubtreeChange: function(c, i) {
      c[e] && c[e]._onSubtreeChange(i);
    }
  });
})();
const ts = "ashlar-autosave:", es = 1e3;
function ns(t, e) {
  return e ? ts + (t || "") + ":" + e : null;
}
function rs(t, e = es) {
  if (t == null) return 0;
  if (t === "") return e;
  const n = parseInt(String(t), 10);
  return isNaN(n) || n < 0 ? e : n;
}
(function() {
  const t = "data-ashlar-autosave", e = "ashlarAutosave", n = "data-ashlar-autosave-clear", a = "data-ashlar-autosave-debounce-input", d = '[data-ashlar-autosave-exclude], input[type="password"]';
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const c = {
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
    const u = s.getAttribute(t) || s.id, m = ns(window.location.pathname, u);
    if (!m) {
      j("ashlar-autosave: form needs an id or data-ashlar-autosave value", s);
      return;
    }
    this.dom = s, this.key = m;
    let p = null;
    function h() {
      const g = pn(s, { exclude: d });
      try {
        localStorage.setItem(m, JSON.stringify(g));
      } catch {
        return;
      }
      I(s, "ashlar-autosave:saved", { target: s, data: g });
    }
    function f() {
      let g;
      try {
        g = localStorage.getItem(m);
      } catch {
        return;
      }
      if (!g) return;
      let A;
      try {
        A = JSON.parse(g);
      } catch {
        return;
      }
      if (G(s, "ashlar-autosave:before-restore", { target: s, data: A }).defaultPrevented) return;
      const C = mn(s, A);
      for (let q = 0; q < C.length; q++)
        C[q].dispatchEvent(new Event("input", { bubbles: !0 })), C[q].dispatchEvent(new Event("change", { bubbles: !0 }));
      I(s, "ashlar-autosave:restored", { target: s, data: A });
    }
    function v() {
      try {
        localStorage.removeItem(m);
      } catch {
        return;
      }
      I(s, "ashlar-autosave:cleared", { target: s });
    }
    this._onFocusout = function(g) {
      const A = g.target;
      i(A) && A.name && !A.matches(d) && h();
    }, this._onChange = function(g) {
      const A = g.target;
      i(A) && A.name && !A.matches(d) && h();
    }, this._onSubmit = function() {
      v();
    }, this._onReset = function() {
      v();
    }, this._onClearClick = function(g) {
      g.target.closest("[" + n + "]") && v();
    }, s.addEventListener("focusout", this._onFocusout), s.addEventListener("change", this._onChange), s.addEventListener("submit", this._onSubmit), s.addEventListener("reset", this._onReset), s.addEventListener("click", this._onClearClick);
    const l = rs(s.getAttribute(a));
    return l > 0 && (this._onInput = function(g) {
      const A = g.target;
      !i(A) || !A.name || A.matches(d) || (p !== null && clearTimeout(p), p = setTimeout(h, l));
    }, s.addEventListener("input", this._onInput)), this._getInputTimer = function() {
      return p;
    }, f(), this;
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
  }, d = {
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
  function i(y) {
    return c.test(String(y ?? "").replace(/[\u0000-\u0020\u007f]/g, ""));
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
  let u = 0;
  function m(y) {
    return !!(o[y] || s[y] || r[y] || y === "link");
  }
  function p(y) {
    this.dom = y;
    const b = this;
    if (this._textarea = y.querySelector("textarea"), !this._textarea)
      return j("[ashlar-editor] No <textarea> found inside", y), this;
    const E = this._textarea.getAttribute("placeholder") || "";
    this._textarea.setAttribute("data-ashlar-editor-source", ""), this._surface = document.createElement("div"), this._surface.className = "ashlar-editor__surface", this._surface.setAttribute("contenteditable", "true"), this._surface.setAttribute("role", "textbox"), this._surface.setAttribute("aria-multiline", "true"), E && this._surface.setAttribute("data-ashlar-placeholder", E);
    const w = this._textarea.id;
    if (w) {
      const k = y.querySelector('label[for="' + w + '"]');
      k && (k.id || (k.id = w + "-label"), this._surface.setAttribute("aria-labelledby", k.id));
    }
    this._surface.id = w ? w + "-surface" : "ashlar-editor-surface-" + ++u;
    const _ = this._textarea.value.trim();
    _ && this._setSurfaceHTML(_) && this._syncToTextarea();
    const T = y.querySelector('[role="toolbar"]');
    if (T && T.nextSibling ? y.insertBefore(this._surface, T.nextSibling) : y.appendChild(this._surface), T) {
      T.setAttribute("aria-controls", this._surface.id);
      const k = T.querySelectorAll("[data-ashlar-editor-action]");
      for (let x = 0; x < k.length; x++) {
        const D = k[x].getAttribute("data-ashlar-editor-action");
        m(D) && k[x].setAttribute("aria-pressed", "false");
      }
    }
    this._onInput = function() {
      b._syncToTextarea(), I(b.dom, "ashlar-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      });
    }, this._onMousedownToolbar = function(k) {
      k.target.closest("[data-ashlar-editor-action]") && k.preventDefault();
    }, this._onClickToolbar = function(k) {
      const x = k.target.closest("[data-ashlar-editor-action]");
      if (!x) return;
      const D = x.getAttribute("data-ashlar-editor-action");
      b._execAction(D);
    }, this._onPaste = function(k) {
      k.preventDefault();
      const x = v(k.clipboardData);
      x && document.execCommand("insertHTML", !1, x);
    }, this._onDragOver = function(k) {
      const x = k.dataTransfer;
      !x || !x.types.includes("text/html") && !x.types.includes("text/plain") || (k.preventDefault(), x.dropEffect = "copy");
    }, this._onDrop = function(k) {
      l(b._surface, k);
    }, this._onKeydown = function(k) {
      C(b, k);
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
      const k = b._surface.innerHTML;
      b._setSurfaceHTML(b._textarea.value) && b._syncToTextarea(), b._surface.innerHTML !== k && I(b.dom, "ashlar-editor:changed", {
        html: b._surface.innerHTML,
        target: b.dom
      });
    }, this._surface.addEventListener("input", this._onInput), this._surface.addEventListener("paste", this._onPaste), this._surface.addEventListener("dragover", this._onDragOver), this._surface.addEventListener("drop", this._onDrop), this._surface.addEventListener("keydown", this._onKeydown), this._surface.addEventListener("focus", this._onFocus), this._surface.addEventListener("blur", this._onBlur), this._textarea.addEventListener("input", this._onTextareaInput), T && (T.addEventListener("mousedown", this._onMousedownToolbar), T.addEventListener("click", this._onClickToolbar)), this._onSetContent = function(k) {
      const x = k.detail && k.detail.html;
      x !== void 0 && (b._setSurfaceHTML(x), b._syncToTextarea(), I(b.dom, "ashlar-editor:changed", {
        html: b._textarea.value,
        target: b.dom
      }));
    }, y.addEventListener("ashlar-editor:set-content", this._onSetContent);
    const L = this._textarea.form;
    return L && (this._onFormReset = function() {
      setTimeout(function() {
        b._setSurfaceHTML(b._textarea.value) && b._syncToTextarea(), I(y, "ashlar-editor:changed", {
          html: b._surface.innerHTML,
          target: y
        });
      }, 0);
    }, L.addEventListener("reset", this._onFormReset)), this;
  }
  p.prototype._setSurfaceHTML = function(y) {
    const b = [], E = A(y == null ? "" : String(y), b);
    return this._surface.innerHTML !== E && (this._surface.innerHTML = E), b.length && yt(this.dom) && j("[ashlar-editor] Sanitizer removed: " + b.join(", "), this.dom), b.length > 0;
  }, p.prototype._syncToTextarea = function() {
    this._textarea && (this._textarea.value = this._surface.innerHTML);
  }, p.prototype._execAction = function(y) {
    if (!(!y || G(this.dom, "ashlar-editor:before-change", {
      action: y,
      target: this.dom
    }).defaultPrevented)) {
      if (this._surface.focus(), o[y])
        document.execCommand(o[y], !1, null);
      else if (s[y]) {
        const E = s[y], w = h(this._surface);
        w && w.toLowerCase() === E ? document.execCommand("formatBlock", !1, "<p>") : document.execCommand("formatBlock", !1, "<" + E + ">");
      } else r[y] ? document.execCommand(r[y], !1, null) : y === "link" ? q(this) : y === "unlink" ? document.execCommand("unlink", !1, null) : y === "clear" && (document.execCommand("removeFormat", !1, null), document.execCommand("formatBlock", !1, "<p>"));
      this._syncToTextarea(), this._updateActiveStates();
    }
  }, p.prototype._updateActiveStates = function() {
    const y = this.dom.querySelector('[role="toolbar"]');
    if (!y) return;
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return;
    const E = b.anchorNode;
    if (!E || !this._surface.contains(E)) return;
    const w = y.querySelectorAll("[data-ashlar-editor-action]");
    for (let _ = 0; _ < w.length; _++) {
      const T = w[_], L = T.getAttribute("data-ashlar-editor-action");
      let k = !1;
      if (o[L])
        try {
          k = document.queryCommandState(o[L]);
        } catch {
        }
      else if (s[L]) {
        const x = h(this._surface);
        k = x && x.toLowerCase() === s[L];
      } else if (r[L])
        try {
          k = document.queryCommandState(r[L]);
        } catch {
        }
      else L === "link" && (k = !!f(b.anchorNode, "A", this._surface));
      if (m(L)) {
        const x = String(k);
        T.getAttribute("aria-pressed") !== x && T.setAttribute("aria-pressed", x);
      }
      k ? T.classList.contains("ashlar-editor-active") || T.classList.add("ashlar-editor-active") : T.classList.contains("ashlar-editor-active") && T.classList.remove("ashlar-editor-active");
    }
  }, p.prototype.getHTML = function() {
    return this._surface ? this._surface.innerHTML : "";
  }, p.prototype.setHTML = function(y) {
    this._surface && (this._setSurfaceHTML(y), this._syncToTextarea(), I(this.dom, "ashlar-editor:changed", {
      html: this._textarea.value,
      target: this.dom
    }));
  }, p.prototype.destroy = function() {
    if (!this.dom[e]) return;
    this._surface && (this._surface.removeEventListener("input", this._onInput), this._surface.removeEventListener("paste", this._onPaste), this._surface.removeEventListener("dragover", this._onDragOver), this._surface.removeEventListener("drop", this._onDrop), this._surface.removeEventListener("keydown", this._onKeydown), this._surface.removeEventListener("focus", this._onFocus), this._surface.removeEventListener("blur", this._onBlur), this._surface.remove());
    const y = this.dom.querySelector('[role="toolbar"]');
    y && (y.removeEventListener("mousedown", this._onMousedownToolbar), y.removeEventListener("click", this._onClickToolbar)), this._detachSelection ? this._detachSelection() : document.removeEventListener("selectionchange", this._onSelectionChange), this.dom.removeEventListener("ashlar-editor:set-content", this._onSetContent);
    const b = this._textarea ? this._textarea.form : null;
    if (b && this._onFormReset && b.removeEventListener("reset", this._onFormReset), this._textarea && (this._onTextareaInput && this._textarea.removeEventListener("input", this._onTextareaInput), this._textarea.removeAttribute("data-ashlar-editor-source")), this._closeLinkPopover)
      this._closeLinkPopover();
    else {
      const E = this.dom.querySelector(".ashlar-editor__link-popover");
      E && E.remove();
    }
    delete this.dom[e];
  };
  function h(y) {
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return null;
    let E = b.anchorNode;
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
  function f(y, b, E) {
    for (; y && y !== E; ) {
      if (y.nodeType === 1 && y.tagName === b)
        return y;
      y = y.parentNode;
    }
    return null;
  }
  function v(y) {
    if (!y) return "";
    const b = y.getData("text/html");
    if (b) return A(b);
    const E = y.getData("text/plain");
    if (!E) return "";
    const w = E.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    return A("<p>" + w + "</p>");
  }
  function l(y, b) {
    var L, k;
    if (b.defaultPrevented) return;
    b.preventDefault();
    const E = v(b.dataTransfer);
    if (!E) return;
    const w = (L = document.caretPositionFromPoint) == null ? void 0 : L.call(document, b.clientX, b.clientY);
    let _ = document.createRange();
    w ? _.setStart(w.offsetNode, w.offset) : _ = ((k = document.caretRangeFromPoint) == null ? void 0 : k.call(document, b.clientX, b.clientY)) || _, y.contains(_.startContainer) || (_.selectNodeContents(y), _.collapse(!1)), y.focus({ preventScroll: !0 });
    const T = document.getSelection();
    T.removeAllRanges(), T.addRange(_), document.execCommand("insertHTML", !1, E);
  }
  function g(y, b) {
    y && y.indexOf(b) === -1 && y.push(b);
  }
  function A(y, b) {
    const E = document.createElement("template");
    return E.innerHTML = y, S(E.content, b), E.innerHTML;
  }
  function S(y, b) {
    const E = Array.from(y.childNodes);
    for (let w = 0; w < E.length; w++) {
      const _ = E[w];
      if (_.nodeType === 3) continue;
      if (_.nodeType !== 1) {
        y.removeChild(_);
        continue;
      }
      const T = _.tagName, L = T.toLowerCase();
      if (_.namespaceURI !== "http://www.w3.org/1999/xhtml" || d[T]) {
        g(b, L), y.removeChild(_);
        continue;
      }
      if (a[T]) {
        const k = Array.from(_.attributes);
        for (let x = 0; x < k.length; x++) {
          const D = k[x].name;
          if (T === "A" && D === "href") {
            const O = _.getAttribute("href") || "";
            i(O) || (g(b, "a[href]"), _.removeAttribute("href"));
          } else {
            if (T === "A" && D === "rel" && _.getAttribute("rel") === "noopener noreferrer")
              continue;
            g(b, L + "[" + D + "]"), _.removeAttribute(D);
          }
        }
        T === "A" && _.setAttribute("rel", "noopener noreferrer"), S(_, b);
      } else {
        for (S(_, b), g(b, L); _.firstChild; )
          y.insertBefore(_.firstChild, _);
        y.removeChild(_);
      }
    }
  }
  function C(y, b) {
    if (!(b.ctrlKey || b.metaKey)) return;
    let E = null;
    switch (b.key.toLowerCase()) {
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
    E && (b.preventDefault(), y._execAction(E));
  }
  function q(y) {
    const b = window.getSelection();
    if (!b || b.rangeCount === 0) return;
    const E = f(b.anchorNode, "A", y._surface), w = b.getRangeAt(0).cloneRange();
    y._closeLinkPopover && y._closeLinkPopover();
    const _ = rt(y.dom, "ashlar-editor-link-popover", "ashlar-editor");
    if (!_) return;
    const T = _.firstElementChild;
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
      const V = L.value.trim();
      if (F(), O(), y._surface.focus(), !(V && !i(V)))
        if (V)
          if (E)
            E.setAttribute("href", V), E.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea(), I(y.dom, "ashlar-editor:changed", {
              html: y._textarea.value,
              target: y.dom
            });
          else {
            document.execCommand("createLink", !1, V);
            const Y = window.getSelection();
            if (Y && Y.anchorNode) {
              const tt = f(Y.anchorNode, "A", y._surface);
              tt && (tt.setAttribute("rel", "noopener noreferrer"), y._syncToTextarea());
            }
          }
        else E && document.execCommand("unlink", !1, null);
    }
    function H() {
      F(), O(), y._surface.focus();
    }
    function U() {
      F();
    }
    function K(V) {
      const Y = y.dom.contains(V.target) && V.target.closest('[data-ashlar-editor-action="link"]');
      !T.contains(V.target) && !Y && U();
    }
    y._closeLinkPopover = F, k.addEventListener("click", P), x.addEventListener("click", H), L.addEventListener("keydown", function(V) {
      V.key === "Enter" ? (V.preventDefault(), P()) : V.key === "Escape" && (V.preventDefault(), H());
    }), document.addEventListener("mousedown", K);
  }
  z(t, e, p, "ashlar-editor", {
    attributes: n
  });
})();
(function() {
  if (typeof window < "u" && window.Ashlar && window.Ashlar._fillDeclarativeBound) return;
  typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar._fillDeclarativeBound = !0);
  const t = { ashlarFillForm: !0, ashlarFillStore: !0 };
  function e(a) {
    const d = {}, c = a.dataset;
    for (const i in c) {
      if (!i.startsWith("ashlarFill") || t[i]) continue;
      const o = i.slice(10);
      o && (d[o.charAt(0).toLowerCase() + o.slice(1)] = c[i]);
    }
    return d;
  }
  function n(a, d) {
    const c = window.CSS && CSS.escape ? CSS.escape(d) : d, i = document.querySelectorAll('[data-ashlar-fill-id="' + c + '"]');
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
    const d = a.target.closest("[data-ashlar-fill-form]");
    if (!d) return;
    const c = d.getAttribute("data-ashlar-fill-form"), i = document.getElementById(c);
    if (!i) return;
    const o = e(d), s = Object.keys(o).length > 0;
    window.Ashlar.ashlarFill(i, s ? o : null);
  }), document.addEventListener("ashlar-fill:request", function(a) {
    const d = a.detail;
    if (!d) return;
    const c = a.target, i = d.id;
    if (i == null) {
      window.Ashlar.ashlarFill(c, null);
      return;
    }
    const o = n(c, i);
    if (!o) return;
    const s = e(o);
    window.Ashlar.ashlarFill(c, s);
  });
})();
function as(t, e = "-") {
  if (t == null) return "";
  const n = e || "-", a = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, n).replace(new RegExp(`${a}+`, "g"), n).replace(new RegExp(`^${a}+|${a}+$`, "g"), "");
}
(function() {
  const t = "data-ashlar-slug-from", e = "ashlarSlug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-slug-from": { prop: "sourceName", type: "string", read: Q, fallback: "", description: "Name of the source input field to derive URL slug from" }
  }, a = J(n), d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function c(i) {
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
    return gn(i, d, {
      get: function() {
        return d.get.call(i);
      },
      set: function(u) {
        d.set.call(i, u), r._mirroring || (r._pristine = u === "" || u === null || u === void 0);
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
  c.prototype._mirror = function() {
    this._mirroring = !0, this.dom.value = as(this.source.value), this.dom.dispatchEvent(new Event("input", { bubbles: !0 })), this._mirroring = !1;
  }, c.prototype.destroy = function() {
    this.dom[e] && (this.source.removeEventListener("input", this._onSource), this.dom.removeEventListener("input", this._onSlug), this._onFormReset && this.form && this.form.removeEventListener("reset", this._onFormReset), Object.defineProperty(this.dom, "value", d), delete this.dom[e]);
  }, z(t, e, c, "ashlar-slug", {
    attributes: n
  });
})();
function is(t, e = Date.now()) {
  if (!t)
    return { value: 0, unit: "second", isOlderThanMonth: !1 };
  const n = typeof e == "number" ? e : e.getTime(), a = t.getTime(), d = Math.floor((a - n) / 1e3), c = Math.abs(d);
  return c < 10 ? { value: 0, unit: "second", isOlderThanMonth: !1 } : c < 60 ? { value: d, unit: "second", isOlderThanMonth: !1 } : c < 3600 ? { value: Math.round(d / 60), unit: "minute", isOlderThanMonth: !1 } : c < 86400 ? { value: Math.round(d / 3600), unit: "hour", isOlderThanMonth: !1 } : c < 604800 ? { value: Math.round(d / 86400), unit: "day", isOlderThanMonth: !1 } : c < 2592e3 ? { value: Math.round(d / 604800), unit: "week", isOlderThanMonth: !1 } : { value: Math.round(d / 2592e3), unit: "month", isOlderThanMonth: !0 };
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
    "data-ashlar-time": { type: "enum", values: ["relative", "short", "medium", "long", "iso"], fallback: "relative", effect: b, description: "Time format style preset or activator" },
    "data-ashlar-time-locale": { type: "string", effect: b, description: "BCP 47 language tag override for time formatting" }
  }, a = {}, d = {};
  function c(_) {
    return _.getAttribute("data-ashlar-time-locale") || Z(_);
  }
  function i(_, T) {
    const L = (_ || "") + "|" + JSON.stringify(T);
    return a[L] || (a[L] = new Intl.DateTimeFormat(_, T)), a[L];
  }
  function o(_) {
    const T = _ || "";
    return d[T] || (d[T] = new Intl.RelativeTimeFormat(_, { numeric: "auto", style: "narrow" })), d[T];
  }
  const s = /* @__PURE__ */ new Set();
  let r = null;
  function u() {
    r || (r = setInterval(p, 6e4));
  }
  function m() {
    r && (clearInterval(r), r = null);
  }
  function p() {
    for (const _ of s) {
      if (!document.body.contains(_.dom)) {
        s.delete(_);
        continue;
      }
      A(_);
    }
    s.size === 0 && m();
  }
  function h(_, T) {
    const L = xt(T), k = (T || "").toLowerCase().split("-")[0], x = i(T, me("full", _)), D = x.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (L && D !== k && L.monthsLong) {
      const O = L.monthsLong[_.getMonth()], F = _.getDate(), P = _.getFullYear(), H = String(_.getHours()).padStart(2, "0"), U = String(_.getMinutes()).padStart(2, "0");
      return `${F} ${O} ${P}, ${H}:${U}`;
    }
    return x.format(_);
  }
  function f(_, T) {
    const L = me("short", _), k = xt(T), x = (T || "").toLowerCase().split("-")[0], D = i(T, L), O = D.resolvedOptions().locale.toLowerCase().split("-")[0];
    if (k && O !== x && k.monthsShort) {
      const F = k.monthsShort[_.getMonth()], P = _.getDate(), H = L.year ? " " + _.getFullYear() : "";
      return `${P} ${F}${H}`;
    }
    return D.format(_);
  }
  function v(_, T) {
    return i(T, me("date", _)).format(_);
  }
  function l(_, T) {
    return i(T, me("time", _)).format(_);
  }
  function g(_, T) {
    const L = is(_);
    return L.isOlderThanMonth ? f(_, T) : o(T).format(L.value, L.unit);
  }
  function A(_) {
    const T = _.dom.getAttribute("datetime");
    if (!T) return;
    const L = at(T);
    if (!L) return;
    const k = _.dom.getAttribute(t) || "short", x = c(_.dom);
    let D;
    switch (k) {
      case "relative":
        D = g(L, x);
        break;
      case "full":
        D = h(L, x);
        break;
      case "date":
        D = v(L, x);
        break;
      case "time":
        D = l(L, x);
        break;
      default:
        D = f(L, x);
        break;
    }
    _._formattedText = D, _.dom.textContent !== D && (_.dom.textContent = D), k !== "full" && (_.dom.title = h(L, x));
  }
  const S = /* @__PURE__ */ new Set();
  let C = !1;
  function q() {
    Gt(), !C && (C = !0, document.addEventListener("ashlar-core:locale-change", function() {
      S.forEach(function(_) {
        A(_);
      });
    }));
  }
  function y(_) {
    return this.dom = _, S.add(this), q(), A(this), _.getAttribute(t) === "relative" && (s.add(this), u()), this;
  }
  y.prototype.render = function() {
    A(this);
  }, y.prototype.destroy = function() {
    S.delete(this), this._onLocaleChange && document.removeEventListener("ashlar-core:locale-change", this._onLocaleChange), s.delete(this), s.size === 0 && m(), delete this.dom[e];
  };
  function b(_) {
    const T = _[e];
    if (!T) return;
    _.getAttribute(t) === "relative" ? (s.add(T), u()) : (s.delete(T), s.size === 0 && m()), A(T);
  }
  function E(_) {
    _.nodeType === 1 && _.hasAttribute && _.hasAttribute(t) && _[e] && A(_[e]);
  }
  function w(_) {
    const T = _[e];
    T && _.textContent !== T._formattedText && A(T);
  }
  z(t, e, y, "ashlar-time", {
    attributes: n,
    extraAttributes: ["datetime", "lang"],
    onAttributeChange: b,
    onSubtreeChange: w,
    onInit: E
  });
})();
function ss(t, e, n) {
  if (!Array.isArray(t) || !e || !e.field) return t;
  const { field: a, direction: d } = e, c = d === "desc", i = t.map((s) => s ? s[a] : void 0), o = Oe(i);
  return [...t].sort((s, r) => {
    const u = s ? s[a] : void 0, m = r ? r[a] : void 0, p = Me(u, m, o, n);
    return c ? -p : p;
  });
}
function ga(t, e) {
  if (!Array.isArray(t) || !e || typeof e != "object") return t;
  const n = Object.keys(e).filter((a) => Array.isArray(e[a]) && e[a].length > 0);
  return n.length ? t.filter((a) => a ? n.every((d) => Tn(a[d], e[d])) : !1) : t;
}
function os(t, e, n) {
  if (!Array.isArray(t) || !e || !n || !n.length) return t;
  const a = sn(e);
  return a.length ? t.filter((d) => d ? a.every(
    (c) => n.some((i) => {
      const o = d[i];
      return o != null && jr(String(o), [c]);
    })
  ) : !1) : t;
}
function ls(t, e, n) {
  if (!Array.isArray(t) || !t.length) return 0;
  if (n === "count") return t.length;
  const a = t.map((c) => c && c[e] != null ? parseFloat(c[e]) : NaN).filter((c) => Number.isFinite(c)), d = a.reduce((c, i) => c + i, 0);
  return n === "sum" ? d : n === "avg" && a.length ? d / a.length : 0;
}
function cs(t, e = {}, n = [], a) {
  if (!Array.isArray(t))
    return { records: [], total: 0, filtered: 0 };
  const d = t.length;
  let c = t;
  e.filters && (c = ga(c, e.filters)), e.search && (c = os(c, e.search, n));
  const i = c.length;
  if (e.sort && (c = ss(c, e.sort, a)), e.offset || e.limit) {
    const o = e.offset || 0, s = e.limit || c.length;
    c = c.slice(o, o + s);
  }
  return { records: c, total: d, filtered: i };
}
function ds(t, e) {
  return !Array.isArray(t) || !e || typeof e != "object" ? t : t.map((n) => {
    if (!n) return null;
    const a = { ...n };
    for (const [d, c] of Object.entries(e))
      if (typeof c == "function")
        try {
          a[d] = c(n);
        } catch {
          a[d] = void 0;
        }
    return a;
  });
}
function us(t, e, n, a = "_meta") {
  if (!Array.isArray(t) || !t.includes(a)) return !0;
  for (const d of Object.keys(e || {})) {
    if (!t.includes(d)) return !0;
    const c = e[d] && e[d].indexes || [], i = n && n[d] || [];
    if (c.some((o) => !i.includes(o))) return !0;
  }
  return !1;
}
function ar(t) {
  return { ok: !1, error: t && t.message ? t.message : String(t) };
}
function hs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.trim();
  if (!e) return null;
  try {
    const n = JSON.parse(e);
    if (!Array.isArray(n)) return null;
    const a = /* @__PURE__ */ new Map();
    for (const d of n) {
      const c = d == null ? void 0 : d.id;
      if (typeof c != "string" && typeof c != "number") return null;
      a.set(c, d);
    }
    return Array.from(a.values()).sort((d, c) => typeof d.id != typeof c.id ? typeof d.id == "number" ? -1 : 1 : d.id < c.id ? -1 : d.id > c.id ? 1 : 0);
  } catch {
    return null;
  }
}
const Lt = "ashlar_data_store";
function fs({ name: t = Lt, getIdb: e, getRequiredStores: n, metaStore: a, onBlocked: d, warn: c }) {
  const i = typeof t == "string" && t.trim() ? t.trim() : Lt;
  let o = null, s = null;
  function r(m) {
    const p = () => {
      o === m && (o = null, s = null);
    };
    m.onversionchange = () => {
      m.close(), p();
    }, m.onclose = p, o = m;
  }
  function u() {
    if (o) return Promise.resolve(o);
    if (s) return s;
    const m = e();
    if (!m)
      return c("[ashlar-data-store] IndexedDB is not available in this environment"), Promise.resolve(null);
    let p;
    try {
      p = m.open(i);
    } catch {
      return c("[ashlar-data-store] IndexedDB open failed"), Promise.resolve(null);
    }
    const h = new Promise((f) => {
      const v = (A) => {
        s === h && (s = null), c(A), f(null);
      }, l = n(), g = Object.keys(l);
      p.onerror = () => v("[ashlar-data-store] IndexedDB open failed"), p.onsuccess = (A) => {
        const S = A.target.result, C = Array.from(S.objectStoreNames), q = g.filter((L) => C.includes(L));
        let y = {};
        if (q.length > 0) {
          const L = S.transaction(q, "readonly");
          for (const k of q)
            y[k] = Array.from(L.objectStore(k).indexNames);
        }
        if (!us(C, l, y, a))
          return r(S), f(S);
        const E = S.version;
        S.close();
        const w = m.open(i, E + 1);
        let _ = !1, T = null;
        w.onblocked = () => {
          c("[ashlar-data-store] Database upgrade blocked — waiting for other tabs to close connection"), d(), T || (T = setTimeout(() => {
            _ || (_ = !0, v("[ashlar-data-store] Database upgrade timed out while blocked"));
          }, 5e3));
        }, w.onerror = () => {
          _ || (T && clearTimeout(T), _ = !0, v("[ashlar-data-store] Database upgrade failed"));
        }, w.onupgradeneeded = (L) => {
          const k = L.target.result, x = L.target.transaction;
          k.objectStoreNames.contains(a) || k.createObjectStore(a, { keyPath: "key" });
          for (const D of g)
            if (k.objectStoreNames.contains(D)) {
              const O = x.objectStore(D);
              for (const F of l[D].indexes)
                O.indexNames.contains(F) || O.createIndex(F, F, { unique: !1 });
            } else {
              const O = k.createObjectStore(D, { keyPath: "id" });
              for (const F of l[D].indexes)
                O.createIndex(F, F, { unique: !1 });
            }
        }, w.onsuccess = (L) => {
          if (_) {
            L.target.result && L.target.result.close();
            return;
          }
          T && clearTimeout(T), _ = !0;
          const k = L.target.result;
          r(k), f(k);
        };
      };
    });
    return s = h, h;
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
  }, d = J(a), c = "_meta", i = "1.0", o = /* @__PURE__ */ Object.create(null);
  function s(R) {
    R && R.name === "QuotaExceededError" && I(document, "ashlar-data-store:quota-exceeded", { error: R });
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
  let u = null, m = null;
  function p(R) {
    if (!R) return Lt;
    const M = R.getAttribute("data-ashlar-data-store-db");
    if (M === null) return Lt;
    const N = M.trim();
    return N || (j('[ashlar-data-store] Empty data-ashlar-data-store-db attribute — falling back to "' + Lt + '"', R), Lt);
  }
  function h(R) {
    if (m) return m;
    const M = R || (typeof document < "u" ? document.querySelector(`[${t}]`) : null);
    return u = p(M), m = fs({
      name: u,
      getIdb: () => typeof indexedDB > "u" ? null : indexedDB,
      getRequiredStores: r,
      metaStore: c,
      onBlocked: () => I(document, "ashlar-data-store:blocked", { db: u }),
      warn: (N) => j(N)
    }), m;
  }
  const f = () => h().get();
  async function v(R) {
    if (!he() || !R) return R;
    const M = { ...R }, N = M.id, W = await $a(M);
    return !W || !W.encrypted ? R : {
      ...W,
      id: N
    };
  }
  async function l(R) {
    return !R || !R.encrypted || !he() ? R : Qa(R, { silent: !0 });
  }
  const g = (R, M) => f().then((N) => N ? N.transaction(R, M).objectStore(R) : null);
  function A(R) {
    return new Promise((M, N) => {
      R.onsuccess = () => M(R.result), R.onerror = () => N(R.error);
    });
  }
  const S = (R) => g(R, "readonly").then((M) => M ? A(M.getAll()) : []).then((M) => he() ? Promise.all(M.map((N) => l(N))) : M), C = (R) => {
    if (typeof R == "string" && R.trim() !== "") {
      const M = Number(R);
      return Number.isFinite(M) && String(M) === R.trim() ? M : void 0;
    }
    if (typeof R == "number" && Number.isFinite(R)) return String(R);
  }, q = (R, M) => g(R, "readonly").then((N) => N ? A(N.get(M)).then((W) => {
    if (W !== void 0) return W;
    const B = C(M);
    return B === void 0 ? null : A(N.get(B));
  }) : null).then((N) => N ? l(N) : null), y = (R) => g(R, "readonly").then((M) => M ? A(M.count()) : 0), b = (R) => g(c, "readonly").then((M) => M ? A(M.get(R)) : null);
  function E(R) {
    if (R._destroyed) throw new DOMException("Data store destroyed", "AbortError");
  }
  async function w(R, {
    records: M = [],
    ids: N = [],
    resolveIds: W = !1,
    reset: B = !1,
    snapshot: $ = !0,
    syncedAt: At = R.lastSyncedAt,
    total: le
  } = {}) {
    E(R);
    const Pt = he() ? await Promise.all(M.map(v)) : M, ce = await f();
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
        N = N.map((de, Ea) => Bt[Ea] === void 0 ? C(de) : de);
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
      }), R._destroyed || s(Et.error || ut), Et.error || ut;
    } finally {
      R._writing = null;
    }
  }
  function _(R) {
    if (this.dom = R, this._name = R.id, this._name || j("[ashlar-data-store] missing id — the store cannot be addressed", R), X(this, R, d), !m)
      h(R);
    else {
      const M = p(R);
      M !== u && j(`[ashlar-data-store] Conflicting data-ashlar-data-store-db="${M}" on #${this._name || "(anonymous)"} ignored — using "${u}"`, R);
    }
    return this._handlers = null, this.isLoaded = !1, this.canServe = !1, this.isInitialized = !1, this.initializationError = null, this.hasCache = !1, this.isSyncing = !1, this.lastSyncedAt = null, this.totalCount = 0, this.presenters = null, this._destroyed = !1, this._writing = null, this._mutationChain = Promise.resolve(), o[this._name] = this, T(this), this.ready = U(this), this;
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
      R._destroyed || (console.error("[ashlar-data-store] " + M + " failed:", B), I(R.dom, "ashlar-data-store:mutation-error", {
        store: R._name,
        action: M,
        requestId: N && N.requestId,
        error: B
      }));
    });
  }
  async function x(R, M) {
    const N = await w(R, M);
    E(R), R.totalCount = N, R.hasCache = R.isLoaded = R.canServe = !0;
  }
  async function D(R, { tempId: M, data: N = {}, requestId: W } = {}) {
    const B = { ...N, id: M };
    await x(R, { records: [B] }), R._destroyed || I(R.dom, "ashlar-data-store:created", { store: R._name, record: B, tempId: M, requestId: W });
  }
  async function O(R, { id: M, data: N = {}, requestId: W } = {}) {
    const B = await q(R._name, M);
    if (!B) throw new Error(`Record not found: ${M}`);
    const $ = { ...B, ...N, id: N.id === void 0 ? B.id : N.id };
    await x(R, { records: [$], ids: $.id !== B.id ? [B.id] : [] }), R._destroyed || I(R.dom, "ashlar-data-store:updated", { store: R._name, record: $, previous: B, requestId: W });
  }
  async function F(R, { id: M, requestId: N } = {}) {
    const W = await q(R._name, M);
    W && await x(R, { ids: [W.id] }), R._destroyed || I(R.dom, "ashlar-data-store:deleted", {
      store: R._name,
      id: W ? W.id : M,
      requestId: N,
      ...!W && { missing: !0 }
    });
  }
  async function P(R, { ids: M = [], requestId: N } = {}) {
    const B = (await Promise.all(M.map(($) => q(R._name, $)))).filter(Boolean).map(($) => $.id);
    B.length && await x(R, { ids: B }), R._destroyed || I(R.dom, "ashlar-data-store:deleted", { store: R._name, ids: B, requestId: N });
  }
  function H(R) {
    let M = null;
    const N = R.dom.getAttribute("data-ashlar-data-store-seed");
    if (N && (M = document.getElementById(N), !M))
      try {
        M = document.querySelector(N);
      } catch {
      }
    return M || (M = R.dom.querySelector('script[type="application/json"]') || R.dom.querySelector("script")), M && M.textContent ? hs(M.textContent) : null;
  }
  function U(R) {
    const M = H(R);
    return R._seedRecords = M, R._population = Promise.resolve(), M ? (R.lastSyncedAt = Math.floor(Date.now() / 1e3), R.totalCount = M.length, R.hasCache = !0, R.isLoaded = !0, R.canServe = !0, R.isInitialized = !0, R._readyTimer = setTimeout(() => {
      R._destroyed || (I(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "seed" }), R._destroyed || I(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: !0, lastSyncedAt: R.lastSyncedAt, count: R.totalCount, source: "seed" }));
    }, 0), R._population = f().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return w(R, { records: M, reset: !0 });
    }).then(() => {
      R._destroyed || (R._seedRecords = null);
    }), R._population.catch(() => {
    }), Promise.resolve({ ok: !0, source: "seed" })) : f().then((N) => {
      if (!N) throw new Error("IndexedDB is unavailable");
      return b(R._name);
    }).then(async (N) => {
      if (!R._destroyed) {
        if (N && N.schema_version !== i) {
          if (await w(R, { reset: !0 }), R._destroyed) return;
          N = null;
        }
        R.lastSyncedAt = (N == null ? void 0 : N.last_synced_at) || null, R.totalCount = (N == null ? void 0 : N.record_count) || 0, R.hasCache = (N == null ? void 0 : N.has_cache) === !0 || R.totalCount > 0, !(R.hasCache && (R.isLoaded = R.canServe = !0, I(R.dom, "ashlar-data-store:ready", { store: R._name, count: R.totalCount, source: "cache" }), R._destroyed)) && (R.isInitialized = !0, I(R.dom, "ashlar-data-store:initialized", { store: R._name, hasCache: R.hasCache, lastSyncedAt: R.lastSyncedAt, count: R.totalCount }));
      }
    }).catch((N) => {
      if (!R._destroyed)
        return R.isInitialized = !0, R.isLoaded = !1, R.canServe = !1, R.hasCache = !1, R.isSyncing = !1, R.initializationError = N, I(R.dom, "ashlar-data-store:initialization-error", { store: R._name, error: N }), { ok: !1, error: N };
    });
  }
  function K(R) {
    R.isSyncing = !0, I(R.dom, "ashlar-data-store:request-remote-sync", { since: R.lastSyncedAt });
  }
  const V = new Intl.Collator(void 0, { numeric: !0, sensitivity: "base" });
  function Y(R, M, N) {
    return ls(R, M, N);
  }
  function tt(R, M) {
    return ds(M, R.presenters && R.presenters.computed);
  }
  function gt(R, M, N) {
    return cs(M, N, R._searchFields, V);
  }
  const Ft = (R) => R._seedRecords ? Promise.resolve(R._seedRecords) : S(R._name), va = (R, M) => {
    if (!R._seedRecords) return q(R._name, M);
    const N = C(M), W = R._seedRecords.find((B) => B.id === M) || (N === void 0 ? null : R._seedRecords.find((B) => B.id === N));
    return Promise.resolve(W || null);
  };
  function xn(R) {
    R._seedRecords = null, R._population = Promise.resolve();
  }
  _.prototype.getAll = function(R = {}) {
    const M = this;
    return Ft(M).then((N) => {
      const W = gt(M, N, R);
      return {
        data: tt(M, W.records),
        total: W.total,
        filtered: W.filtered
      };
    });
  }, _.prototype.getById = function(R) {
    return va(this, R).then((M) => M ? tt(this, [M])[0] : null);
  }, _.prototype.count = function(R) {
    return !(R && Object.keys(R).length > 0) && !this._seedRecords ? y(this._name) : Ft(this).then((N) => ga(N, R).length);
  }, _.prototype.aggregate = function(R, M) {
    return Ft(this).then((N) => Y(N, R, M));
  }, _.prototype.setPresenters = function(R) {
    this.presenters = R;
  }, Object.defineProperty(_.prototype, "settled", {
    get: function() {
      return this._mutationChain;
    }
  }), _.prototype.applySync = function(R, M, N, W) {
    W = W || {};
    const B = this;
    return L(B, async () => {
      await B._population;
      const $ = await w(B, { records: R, ids: M, resolveIds: !0, syncedAt: N, total: W.total });
      E(B), B.totalCount = $, B.hasCache = !0;
      const At = !B.isLoaded;
      return B.isLoaded = !0, B.canServe = !0, B.isSyncing = !1, B.lastSyncedAt = N, At ? (I(B.dom, "ashlar-data-store:loaded", { store: B._name, count: B.totalCount, meta: W }), B._destroyed || I(B.dom, "ashlar-data-store:ready", { store: B._name, count: B.totalCount, source: "server", meta: W })) : I(B.dom, "ashlar-data-store:synced", {
        store: B._name,
        added: R.length,
        deleted: M.length,
        changed: !0,
        meta: W
      }), { ok: !0 };
    }).catch(($) => {
      if (B._destroyed) return ar($);
      B.isSyncing = !1;
      const At = $ && $.message ? $.message : String($);
      return console.error("[ashlar-data-store] applySync failed:", $), I(B.dom, "ashlar-data-store:sync-error", {
        store: B._name,
        error: At
      }), ar($);
    });
  }, _.prototype.applyQuery = function(R, M) {
    M = M || {};
    const N = this;
    return L(N, async () => {
      try {
        await N._population;
      } catch {
        return N._destroyed ? [] : tt(N, R);
      }
      const W = await w(N, { records: R, snapshot: !1, total: M.total });
      return E(N), N.totalCount = W, R.length > 0 && (N.canServe = !0), tt(N, R);
    }).catch((W) => (N._destroyed || console.error("[ashlar-data-store] applyQuery failed:", W), []));
  }, _.prototype.forceSync = function() {
    this._destroyed || this.isSyncing || K(this);
  }, _.prototype.fullReload = function() {
    const R = this;
    return L(R, async () => {
      await R._population.catch(() => {
      }), await w(R, { reset: !0, syncedAt: null }), xn(R), R.isLoaded = R.hasCache = R.canServe = !1, R.lastSyncedAt = null, R.totalCount = 0, K(R);
    }).catch((M) => {
      if (!R._destroyed) throw M;
    });
  }, _.prototype.destroy = function() {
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
      o[this._name] === this && delete o[this._name], delete this.dom[e];
    }
  };
  function wa() {
    const R = Object.values(o);
    for (const B of R) clearTimeout(B._readyTimer);
    const M = R.map((B) => Promise.all([B.ready, B._population.catch(() => {
    }), B._mutationChain])), N = Promise.all(M).then(() => f()).then((B) => {
      if (!B) return !1;
      const $ = Array.from(B.objectStoreNames);
      return new Promise((At, le) => {
        const Pt = B.transaction($, "readwrite");
        $.forEach((ce) => Pt.objectStore(ce).clear()), Pt.oncomplete = () => At(!0), Pt.onabort = () => le(Pt.error);
      });
    }).then((B) => {
      B && R.forEach(($) => {
        $._destroyed || (xn($), $.isLoaded = !1, $.canServe = !1, $.isInitialized = !0, $.initializationError = null, $.hasCache = !1, $.isSyncing = !1, $.lastSyncedAt = null, $.totalCount = 0);
      });
    }), W = N.catch(() => {
    });
    for (const B of R) B._mutationChain = W;
    return N;
  }
  const Aa = "data-ashlar-data-store-frozen";
  function Fe(R, M) {
    R.setAttribute(Aa, M);
  }
  const oe = z(t, e, _, "ashlar-data-store", {
    attributes: a
  });
  oe.clearAll = wa, oe.init = oe, oe.setStorageKey = Hn, typeof window < "u" && (window.Ashlar = window.Ashlar || {}, window.Ashlar.setStorageKey = Hn);
})();
const ps = {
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
function ms(t, e) {
  if (!t || typeof t != "object") return "";
  const n = Object.assign({}, ps);
  if (e && typeof e == "object")
    for (const d in e)
      e[d] !== void 0 && e[d] !== null && e[d] !== "" && (n[d] = e[d]);
  const a = new URLSearchParams();
  return t.search && a.append(n.search, t.search), t.offset != null && a.append(n.offset, t.offset), t.limit != null && a.append(n.limit, t.limit), t.sort && t.sort.field && t.sort.direction && (a.append(n.sortField, t.sort.field), a.append(n.sortDir, t.sort.direction)), t.filters && typeof t.filters == "object" && Object.keys(t.filters).forEach((d) => {
    const c = t.filters[d];
    Array.isArray(c) && c.length > 0 && a.append(d, c.join(","));
  }), a.toString();
}
function gs(t, e, n) {
  let a = Ct(t, e);
  return n && (a += (a.indexOf("?") !== -1 ? "&" : "?") + n), a;
}
function ir(t) {
  const e = t && t.content !== void 0 ? t.content : t, n = t && t.message ? t.message : null;
  return { record: e, message: n };
}
(function() {
  const t = "data-ashlar-api-connector", e = "ashlarApiConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(h) {
    const f = h[e];
    f && f.refreshConfig();
  }
  function d(h) {
    return h.getAttribute("data-ashlar-api-path") || h.getAttribute("data-ashlar-api-endpoint") || "";
  }
  const c = {
    "data-ashlar-api-connector": { type: "marker", description: "Mounts API connector bridging REST backend and Ashlar data coordinators" },
    "data-ashlar-api-base-url": { prop: "baseUrl", read: Q, type: "string", fallback: "", effect: a, description: "Base URL endpoint for API requests" },
    "data-ashlar-api-path": { prop: "path", read: d, type: "string", fallback: "", effect: a, description: "Resource path appended to base URL" },
    "data-ashlar-api-endpoint": { read: d, type: "string", fallback: "", effect: a, description: "Alias for data-ashlar-api-path" },
    "data-ashlar-api-headers": { prop: "rawHeaders", read: Q, type: "json", fallback: null, effect: a, description: "Custom HTTP headers in JSON format or semicolon-separated pairs" },
    "data-ashlar-api-param-offset": { effect: a, type: "string", fallback: "offset", description: "Query parameter name for pagination offset" },
    "data-ashlar-api-param-limit": { effect: a, type: "string", fallback: "limit", description: "Query parameter name for pagination page size" },
    "data-ashlar-api-param-search": { effect: a, type: "string", fallback: "search", description: "Query parameter name for text search filter" },
    "data-ashlar-api-param-sort-field": { effect: a, type: "string", fallback: "sort_field", description: "Query parameter name for sort field" },
    "data-ashlar-api-param-sort-dir": { effect: a, type: "string", fallback: "sort_dir", description: "Query parameter name for sort direction" },
    "data-ashlar-api-connector-query-debounce": { effect: a, type: "integer", fallback: 200, min: 0, description: "Debounce delay in milliseconds before dispatching query requests" }
  }, i = J(c);
  function o(h) {
    return h.ok ? h.status === 204 ? null : h.json() : h.json().catch(() => null).then((f) => {
      const v = new Error("HTTP " + h.status + ": " + h.statusText);
      throw v.status = h.status, v.data = f, v;
    });
  }
  const s = /* @__PURE__ */ new WeakMap();
  let r = 0;
  function u(h, f) {
    return !h || f == null ? h || "query" : (s.has(h) || s.set(h, ++r), "page:" + s.get(h) + ":" + f);
  }
  function m(h) {
    return this.dom = h, X(this, h, i), h[e] = this, h[n] = this, this.namespace = "ashlar-api-connector", this._inflight = /* @__PURE__ */ new Map(), this._queryTimers = /* @__PURE__ */ new Map(), this.refreshConfig(), this._handlers = null, p(this), this;
  }
  m.prototype.refreshConfig = function() {
    const h = this.dom;
    this.credentials = "same-origin", this.headers = fr(this.rawHeaders);
    const f = {}, v = h.getAttribute("data-ashlar-api-param-offset");
    v && (f.offset = v);
    const l = h.getAttribute("data-ashlar-api-param-limit");
    l && (f.limit = l);
    const g = h.getAttribute("data-ashlar-api-param-search");
    g && (f.search = g);
    const A = h.getAttribute("data-ashlar-api-param-sort-field");
    A && (f.sortField = A);
    const S = h.getAttribute("data-ashlar-api-param-sort-dir");
    S && (f.sortDir = S), this.paramKeys = f;
    const C = h.getAttribute("data-ashlar-api-connector-query-debounce");
    this.queryDebounce = C !== null ? +C : 200, I(this.dom, "ashlar-api-connector:config-changed", {
      baseUrl: this.baseUrl,
      path: this.path,
      headers: this.headers,
      paramKeys: this.paramKeys
    });
  }, m.prototype._reqHeaders = function(h) {
    const f = Object.assign({}, this.headers);
    return !f.Accept && !f.accept && (f.Accept = "application/json"), !f["Content-Type"] && !f["content-type"] && (f["Content-Type"] = "application/json"), h && (f["X-Idempotency-Key"] = h), f;
  }, m.prototype.cancel = function(h) {
    return h && this._inflight.has(h) ? (this._inflight.get(h).abort(), this._inflight.delete(h), !0) : !1;
  }, m.prototype.fetchDelta = function(h, f) {
    const v = this;
    let l = Ct(v.baseUrl, v.path);
    h != null && h !== "" && (l += (l.indexOf("?") !== -1 ? "&" : "?") + "since=" + encodeURIComponent(h));
    const g = f || "sync";
    v._inflight.has(g) && v._inflight.get(g).abort();
    const A = new AbortController();
    return v._inflight.set(g, A), window.fetch(l, {
      method: "GET",
      headers: v._reqHeaders(),
      credentials: v.credentials,
      signal: A.signal
    }).then(o).finally(function() {
      v._inflight.get(g) === A && v._inflight.delete(g);
    });
  }, m.prototype.query = function(h, f) {
    const v = this, l = ms(h, v.paramKeys), g = gs(v.baseUrl, v.path, l), A = u(f, h && h.offset);
    v._inflight.has(A) && v._inflight.get(A).abort();
    const S = new AbortController();
    return v._inflight.set(A, S), window.fetch(g, {
      method: "GET",
      headers: v._reqHeaders(),
      credentials: v.credentials,
      signal: S.signal
    }).then(o).finally(function() {
      v._inflight.get(A) === S && v._inflight.delete(A);
    });
  }, m.prototype.create = function(h, f, v) {
    const l = this;
    return window.fetch(Ct(l.baseUrl, f || l.path), {
      method: "POST",
      headers: l._reqHeaders(v),
      credentials: l.credentials,
      body: JSON.stringify(h)
    }).then(o);
  }, m.prototype.update = function(h, f, v, l, g) {
    const A = this;
    v != null && (f = Object.assign({}, f, { expected_version: v }));
    const S = l ? Ct(A.baseUrl, l) : Ct(A.baseUrl, A.path, h);
    return window.fetch(S, {
      method: "PUT",
      headers: A._reqHeaders(g),
      credentials: A.credentials,
      body: JSON.stringify(f)
    }).then(o);
  }, m.prototype.delete = function(h, f, v) {
    const l = this;
    return window.fetch(Ct(l.baseUrl, f || l.path, h), {
      method: "DELETE",
      headers: l._reqHeaders(v),
      credentials: l.credentials
    }).then(o);
  }, m.prototype.bulkDelete = function(h, f, v) {
    const l = this;
    return window.fetch(Ct(l.baseUrl, f || l.path, "bulk-delete"), {
      method: "DELETE",
      headers: l._reqHeaders(v),
      credentials: l.credentials,
      body: JSON.stringify({ ids: h })
    }).then(o);
  };
  function p(h) {
    h._handlers = {
      sync: function(f) {
        const v = f.detail || {}, l = v.meta && v.meta.targetEl ? v.meta.targetEl : null;
        h.fetchDelta(v.since, l).then(function(g) {
          I(h.dom, "ashlar-api-connector:fetched", { data: g, since: v.since, meta: v.meta || null });
        }).catch(function(g) {
          g && g.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "sync",
            error: g.message,
            status: g.status || 0,
            data: g.data || null,
            since: v.since,
            meta: v.meta || null
          });
        });
      },
      query: function(f) {
        const v = f.detail || {}, l = v.query || v, g = v.meta && v.meta.targetEl ? v.meta.targetEl : null, A = u(g, l.offset), S = h.queryDebounce;
        function C(y, b, E) {
          h.query(b, E).then(function(w) {
            const _ = w || {};
            I(h.dom, "ashlar-api-connector:fetched", {
              data: _.data || (Array.isArray(_) ? _ : []),
              total: _.total,
              filtered: _.filtered,
              offset: b.offset,
              queryGen: b.queryGen,
              meta: y.meta || null
            });
          }).catch(function(w) {
            w && w.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
              action: "query",
              error: w.message,
              status: w.status || 0,
              data: w.data || null,
              meta: y.meta || null
            });
          });
        }
        if (S === 0) {
          C(v, l, g);
          return;
        }
        h._queryTimers.has(A) && clearTimeout(h._queryTimers.get(A));
        const q = setTimeout(function() {
          h._queryTimers.delete(A), C(v, l, g);
        }, S);
        h._queryTimers.set(A, q);
      },
      cancel: function(f) {
        const v = f.detail || {}, l = v.meta && v.meta.targetEl ? v.meta.targetEl : v.targetEl || v.key;
        l && h.cancel(l);
      },
      create: function(f) {
        const v = f.detail || {};
        h.create(v.data, v.url, v.idempotencyKey).then(function(l) {
          const g = ir(l);
          I(h.dom, "ashlar-api-connector:created", {
            record: g.record,
            tempId: v.tempId,
            message: g.message,
            meta: v.meta || null
          });
        }).catch(function(l) {
          l && l.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "create",
            error: l.message,
            status: l.status || 0,
            data: l.data || null,
            tempId: v.tempId,
            meta: v.meta || null
          });
        });
      },
      update: function(f) {
        const v = f.detail || {};
        h.update(v.id, v.data, v.expected_version, v.url, v.idempotencyKey).then(function(l) {
          const g = ir(l);
          I(h.dom, "ashlar-api-connector:updated", {
            record: g.record,
            id: v.id,
            message: g.message,
            meta: v.meta || null
          });
        }).catch(function(l) {
          l && l.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "update",
            error: l.message,
            status: l.status || 0,
            data: l.data || null,
            id: v.id,
            conflictData: l.status === 409 ? l.data : null,
            meta: v.meta || null
          });
        });
      },
      delete: function(f) {
        const v = f.detail || {};
        h.delete(v.id, v.url, v.idempotencyKey).then(function(l) {
          const g = l && l.message ? l.message : null;
          I(h.dom, "ashlar-api-connector:deleted", {
            response: l,
            id: v.id,
            message: g,
            meta: v.meta || null
          });
        }).catch(function(l) {
          l && l.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "delete",
            error: l.message,
            status: l.status || 0,
            data: l.data || null,
            id: v.id,
            meta: v.meta || null
          });
        });
      },
      bulkDelete: function(f) {
        const v = f.detail || {};
        h.bulkDelete(v.ids, v.url, v.idempotencyKey).then(function(l) {
          const g = l && l.message ? l.message : null;
          I(h.dom, "ashlar-api-connector:bulk-deleted", {
            response: l,
            ids: v.ids,
            message: g,
            meta: v.meta || null
          });
        }).catch(function(l) {
          l && l.name === "AbortError" || I(h.dom, "ashlar-api-connector:error", {
            action: "bulk-delete",
            error: l.message,
            status: l.status || 0,
            data: l.data || null,
            ids: v.ids,
            meta: v.meta || null
          });
        });
      }
    }, h.dom.addEventListener("ashlar-api-connector:request-sync", h._handlers.sync), h.dom.addEventListener("ashlar-api-connector:request-query", h._handlers.query), h.dom.addEventListener("ashlar-api-connector:request-cancel", h._handlers.cancel), h.dom.addEventListener("ashlar-api-connector:request-create", h._handlers.create), h.dom.addEventListener("ashlar-api-connector:request-update", h._handlers.update), h.dom.addEventListener("ashlar-api-connector:request-delete", h._handlers.delete), h.dom.addEventListener("ashlar-api-connector:request-bulk-delete", h._handlers.bulkDelete);
  }
  m.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const h = this;
    h._inflight && (h._inflight.forEach(function(f) {
      f.abort();
    }), h._inflight.clear()), this._queryTimers && (this._queryTimers.forEach(function(f) {
      f && clearTimeout(f);
    }), this._queryTimers.clear()), this._handlers && (h.dom.removeEventListener("ashlar-api-connector:request-sync", h._handlers.sync), h.dom.removeEventListener("ashlar-api-connector:request-query", h._handlers.query), h.dom.removeEventListener("ashlar-api-connector:request-cancel", h._handlers.cancel), h.dom.removeEventListener("ashlar-api-connector:request-create", h._handlers.create), h.dom.removeEventListener("ashlar-api-connector:request-update", h._handlers.update), h.dom.removeEventListener("ashlar-api-connector:request-delete", h._handlers.delete), h.dom.removeEventListener("ashlar-api-connector:request-bulk-delete", h._handlers.bulkDelete), h._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, m, "ashlar-api-connector", {
    attributes: c
  });
})();
(function() {
  const t = "data-ashlar-couchdb-connector", e = "ashlarCouchDbConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(f) {
    const v = f[e];
    v && v.refreshConfig();
  }
  const d = {
    "data-ashlar-couchdb-connector": { type: "marker", description: "Mounts CouchDB/PouchDB connector bridging database and Ashlar data coordinators" },
    "data-ashlar-couchdb-url": { prop: "url", read: Q, type: "string", fallback: "", effect: a, description: "CouchDB server base endpoint URL" },
    "data-ashlar-couchdb-db": { prop: "db", read: Q, type: "string", fallback: "", effect: a, description: "Target CouchDB database name" },
    "data-ashlar-couchdb-auth": { prop: "auth", read: Q, type: "string", fallback: "", effect: a, description: "Authentication credentials for CouchDB requests" },
    "data-ashlar-couchdb-headers": { effect: a, type: "json", fallback: null, description: "Custom HTTP headers in JSON or semicolon-separated format" }
  }, c = J(d);
  function i(f) {
    const v = f && f.content !== void 0 ? f.content : f, l = f && f.message ? f.message : null;
    return { content: v, message: l };
  }
  function o(f) {
    return this.dom = f, X(this, f, c), f[e] = this, f[n] = this, this.namespace = "ashlar-couchdb-connector", this.refreshConfig(), this._deltaController = null, this._handlers = null, h(this), this;
  }
  o.prototype.refreshConfig = function() {
    const f = this.dom;
    this.credentials = "same-origin";
    const v = f.getAttribute("data-ashlar-couchdb-headers") || "";
    this.headers = fr(v, "ashlar-couchdb-connector"), this.auth && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-auth attribute. Storing basic authentication credentials in HTML DOM attributes is highly discouraged and vulnerable to XSS credential extraction. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), v.toLowerCase().includes("authorization") && j("[ashlar-couchdb-connector] Security Warning: Sensitive authorization credentials detected in data-ashlar-couchdb-headers attribute. Please use HttpOnly session cookies or a Backend Proxy Gateway instead."), I(f, "ashlar-couchdb-connector:config-changed", {
      url: this.url,
      db: this.db,
      auth: this.auth ? "[REDACTED]" : "",
      headers: this.headers
    });
  };
  function s(f, v, l) {
    const g = Object.assign({}, Xt(f.headers, f.auth), l || {});
    return v && (g["Idempotency-Key"] = v), g;
  }
  o.prototype.fetchDelta = function(f) {
    const v = this;
    this._deltaController && this._deltaController.abort(), this._deltaController = new AbortController();
    const l = this._deltaController.signal, g = ["include_docs=true", "feed=normal"];
    f && g.push("since=" + encodeURIComponent(f));
    const A = St(v.url, v.db, "_changes") + "?" + g.join("&");
    return window.fetch(A, { method: "GET", headers: Xt(v.headers, v.auth), credentials: v.credentials, signal: l }).then((S) => {
      if (!S.ok) throw new Error("HTTP " + S.status + ": " + S.statusText);
      return S.json();
    }).then((S) => {
      const C = S.results || [];
      return {
        data: C.filter((q) => !q.deleted && q.doc).map((q) => Object.assign({}, q.doc, { id: q.doc._id })),
        deleted: C.filter((q) => q.deleted).map((q) => q.id),
        synced_at: S.last_seq || f || ""
      };
    }).finally(() => {
      v._deltaController && v._deltaController.signal === l && (v._deltaController = null);
    });
  };
  function r(f, v, l) {
    const g = Object.assign({ _id: v.id }, v);
    return g._id || delete g._id, window.fetch(St(f.url, f.db), {
      method: "POST",
      headers: s(f, l),
      credentials: f.credentials,
      body: JSON.stringify(g)
    }).then((A) => {
      if (!A.ok) throw new Error("HTTP " + A.status + ": " + A.statusText);
      return A.json();
    }).then((A) => {
      const S = i(A), C = S.content;
      return { record: Object.assign({}, g, { id: C.id, _id: C.id, _rev: C.rev }), message: S.message };
    });
  }
  o.prototype.create = function(f, v) {
    return r(this, f, v).then((l) => l.record);
  };
  function u(f, v, l, g) {
    const A = Object.assign({ id: String(v), _id: String(v) }, l), S = A._rev || A.rev;
    return (S ? Promise.resolve(S) : window.fetch(St(f.url, f.db, null, v), { method: "GET", headers: Xt(f.headers, f.auth), credentials: f.credentials }).then((q) => {
      if (!q.ok) throw new Error("Could not retrieve document for revision mapping");
      return q.json().then((y) => y._rev);
    })).then((q) => {
      const y = Object.assign({}, A, { _rev: q });
      delete y.rev;
      const b = s(f, g, { "If-Match": q });
      return window.fetch(St(f.url, f.db, null, v), {
        method: "PUT",
        headers: b,
        credentials: f.credentials,
        body: JSON.stringify(y)
      }).then((E) => {
        if (E.ok) return E.json().then((w) => {
          const _ = i(w);
          return { record: Object.assign({}, y, { _rev: _.content.rev }), message: _.message };
        });
        if (E.status === 409) return E.json().then((w) => {
          const _ = new Error("Conflict");
          throw _.status = 409, _.data = w, _;
        });
        throw new Error("HTTP " + E.status + ": " + E.statusText);
      });
    });
  }
  o.prototype.update = function(f, v, l) {
    return u(this, f, v, l).then((g) => g.record);
  };
  function m(f, v, l, g) {
    return (l ? Promise.resolve(l) : window.fetch(St(f.url, f.db, null, v), { method: "GET", headers: Xt(f.headers, f.auth), credentials: f.credentials }).then((S) => {
      if (!S.ok) throw new Error("Could not retrieve document for revision delete");
      return S.json().then((C) => C._rev);
    })).then((S) => {
      const C = St(f.url, f.db, null, v) + "?rev=" + encodeURIComponent(S);
      return window.fetch(C, { method: "DELETE", headers: s(f, g), credentials: f.credentials }).then((q) => {
        if (!q.ok) throw new Error("HTTP " + q.status + ": " + q.statusText);
        return q.json();
      }).then((q) => {
        const y = i(q);
        return { response: y.content, message: y.message };
      });
    });
  }
  o.prototype.delete = function(f, v, l) {
    return m(this, f, v, l).then((g) => g.response);
  };
  function p(f, v, l) {
    return !v || v.length === 0 ? Promise.resolve({ response: { ok: !0, deletedCount: 0 }, message: null }) : window.fetch(St(f.url, f.db, "_all_docs"), {
      method: "POST",
      headers: Xt(f.headers, f.auth),
      credentials: f.credentials,
      body: JSON.stringify({ keys: v })
    }).then((g) => {
      if (!g.ok) throw new Error("HTTP " + g.status + ": " + g.statusText);
      return g.json();
    }).then((g) => {
      const S = (g.rows || []).filter((C) => !C.error && C.value && C.value.rev).map((C) => ({ _id: C.id, _rev: C.value.rev, _deleted: !0 }));
      return S.length === 0 ? { response: { ok: !0, deletedCount: 0 }, message: null } : window.fetch(St(f.url, f.db, "_bulk_docs"), {
        method: "POST",
        headers: s(f, l),
        credentials: f.credentials,
        body: JSON.stringify({ docs: S })
      }).then((C) => {
        if (!C.ok) throw new Error("HTTP " + C.status + ": " + C.statusText);
        return C.json();
      }).then((C) => {
        const q = i(C);
        return { response: { ok: !0, results: q.content, deletedCount: S.length }, message: q.message };
      });
    });
  }
  o.prototype.bulkDelete = function(f, v) {
    return p(this, f, v).then((l) => l.response);
  };
  function h(f) {
    f._handlers = {
      sync: function(v) {
        const l = v.detail || {};
        f.fetchDelta(l.since).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:fetched", { data: g, since: l.since, meta: l.meta || null });
        }).catch(function(g) {
          g && g.name === "AbortError" || I(f.dom, "ashlar-couchdb-connector:error", {
            action: "sync",
            error: g.message,
            status: g.status || 0,
            since: l.since,
            meta: l.meta || null
          });
        });
      },
      create: function(v) {
        const l = v.detail || {};
        r(f, l.data, l.idempotencyKey).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:created", { record: g.record, tempId: l.tempId, message: g.message, meta: l.meta || null });
        }).catch(function(g) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "create",
            error: g.message,
            status: g.status || 0,
            tempId: l.tempId,
            meta: l.meta || null
          });
        });
      },
      update: function(v) {
        const l = v.detail || {}, g = Object.assign({}, l.data);
        l.expected_version !== void 0 && (g._rev = l.expected_version), u(f, l.id, g, l.idempotencyKey).then(function(A) {
          I(f.dom, "ashlar-couchdb-connector:updated", { record: A.record, id: l.id, message: A.message, meta: l.meta || null });
        }).catch(function(A) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "update",
            error: A.message,
            status: A.status || 0,
            id: l.id,
            data: A.status === 409 ? A.data : null,
            conflictData: A.status === 409 ? A.data : null,
            meta: l.meta || null
          });
        });
      },
      delete: function(v) {
        const l = v.detail || {};
        m(f, l.id, l.rev, l.idempotencyKey).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:deleted", { response: g.response, id: l.id, message: g.message, meta: l.meta || null });
        }).catch(function(g) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "delete",
            error: g.message,
            status: g.status || 0,
            id: l.id,
            meta: l.meta || null
          });
        });
      },
      bulkDelete: function(v) {
        const l = v.detail || {};
        p(f, l.ids, l.idempotencyKey).then(function(g) {
          I(f.dom, "ashlar-couchdb-connector:bulk-deleted", { response: g.response, ids: l.ids, message: g.message, meta: l.meta || null });
        }).catch(function(g) {
          I(f.dom, "ashlar-couchdb-connector:error", {
            action: "bulk-delete",
            error: g.message,
            status: g.status || 0,
            ids: l.ids,
            meta: l.meta || null
          });
        });
      }
    }, f.dom.addEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.addEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.addEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.addEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.addEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete);
  }
  o.prototype.destroy = function() {
    if (!this.dom[e]) return;
    const f = this;
    f._deltaController && (f._deltaController.abort(), f._deltaController = null), f._handlers && (f.dom.removeEventListener("ashlar-couchdb-connector:request-sync", f._handlers.sync), f.dom.removeEventListener("ashlar-couchdb-connector:request-create", f._handlers.create), f.dom.removeEventListener("ashlar-couchdb-connector:request-update", f._handlers.update), f.dom.removeEventListener("ashlar-couchdb-connector:request-delete", f._handlers.delete), f.dom.removeEventListener("ashlar-couchdb-connector:request-bulk-delete", f._handlers.bulkDelete), f._handlers = null), delete this.dom[e], delete this.dom[n];
  }, z(t, e, o, "ashlar-couchdb-connector", {
    attributes: d
  });
})();
(function() {
  const t = "data-ashlar-websocket-connector", e = "ashlarWebsocketConnector", n = "ashlarConnector";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = 1e3, d = 3e4;
  function c(p) {
    const h = p[e];
    h && (h.command === "connect" ? h._open() : h._disconnect());
  }
  function i(p) {
    const h = p[e];
    !h || h.command !== "connect" || (h._drop("url-changed"), h._open());
  }
  const o = {
    "data-ashlar-websocket-connector": { prop: "command", type: "enum", values: ["connect", "disconnect"], fallback: "connect", effect: c, description: "Connection command set from outside: connect or disconnect" },
    "data-ashlar-websocket-connector-url": { prop: "url", read: Q, type: "string", fallback: "", effect: i, description: "WebSocket endpoint URL (ws:// or wss://)" }
  }, s = J(o), r = {
    "ashlar-websocket-connector:request-sync": "sync",
    "ashlar-websocket-connector:request-query": "query",
    "ashlar-websocket-connector:request-create": "create",
    "ashlar-websocket-connector:request-update": "update",
    "ashlar-websocket-connector:request-delete": "delete",
    "ashlar-websocket-connector:request-bulk-delete": "bulk-delete"
  };
  function u(p, h) {
    return p === "sync" ? { since: h.since } : p === "query" ? { query: h.query || {} } : p === "create" ? { data: h.data, idempotencyKey: h.idempotencyKey } : p === "update" ? { id: h.id, data: h.data, expected_version: h.expected_version, idempotencyKey: h.idempotencyKey } : p === "delete" ? { id: h.id, idempotencyKey: h.idempotencyKey } : { ids: h.ids, idempotencyKey: h.idempotencyKey };
  }
  function m(p) {
    this.dom = p, X(this, p, s), p[e] = this, p[n] = this, this.namespace = "ashlar-websocket-connector", this._socket = null, this._status = "disconnected", this._attempt = 0, this._timer = null, this._seq = 0, this._pending = /* @__PURE__ */ new Map(), this._held = [];
    const h = this;
    this._onRequest = function(f) {
      h._request(r[f.type], f.detail || {});
    };
    for (const f in r) p.addEventListener(f, this._onRequest);
    return this.command === "connect" && this._open(), this;
  }
  m.prototype._open = function() {
    if (this._socket || this._timer) return;
    const p = this, h = this.url;
    this._attempt++, this._status = "connecting", I(this.dom, "ashlar-websocket-connector:connecting", { url: h, attempt: this._attempt });
    let f;
    try {
      f = new WebSocket(h);
    } catch (v) {
      this._status = "disconnected", this._attempt = 0, this._failAll(this._held, v.message), this._held = [], I(this.dom, "ashlar-websocket-connector:disconnected", { url: h, code: 0, reason: v.message, willReconnect: !1 });
      return;
    }
    this._socket = f, f.onopen = function() {
      p._status = "connected", p._attempt = 0, I(p.dom, "ashlar-websocket-connector:connected", { url: h });
      const v = p._held;
      p._held = [];
      for (let l = 0; l < v.length; l++) p._send(v[l]);
    }, f.onmessage = function(v) {
      p._receive(v.data);
    }, f.onclose = function(v) {
      p._socket = null, p._status = "disconnected", p._failPending("connection closed");
      const l = p.command === "connect";
      I(p.dom, "ashlar-websocket-connector:disconnected", { url: h, code: v.code, reason: v.reason, willReconnect: l }), l && p._scheduleReconnect();
    };
  }, m.prototype._scheduleReconnect = function() {
    const p = this, h = Math.min(a * Math.pow(2, Math.max(0, this._attempt - 1)), d);
    this._timer = setTimeout(function() {
      p._timer = null, p._open();
    }, h);
  }, m.prototype._drop = function(p) {
    const h = !!(this._socket || this._timer);
    clearTimeout(this._timer), this._timer = null, this._attempt = 0, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, p), this._socket = null), h && (this._status = "disconnected", this._failPending("connection closed"), I(this.dom, "ashlar-websocket-connector:disconnected", { url: this.url, code: 1e3, reason: p, willReconnect: !1 }));
  }, m.prototype._disconnect = function() {
    this._drop("disconnect"), this._failAll(this._held, "disconnected"), this._held = [];
  }, m.prototype._request = function(p, h) {
    const f = { ref: String(++this._seq), type: p, detail: h };
    this._status === "connected" ? this._send(f) : this.command === "connect" ? this._held.push(f) : this._fail(f, 0, "disconnected", null);
  }, m.prototype._send = function(p) {
    this._pending.set(p.ref, p), this._socket.send(JSON.stringify(Object.assign({ ref: p.ref, type: p.type }, u(p.type, p.detail))));
  }, m.prototype._receive = function(p) {
    let h;
    try {
      h = JSON.parse(p);
    } catch {
      j("[ashlar-websocket-connector] Ignored a frame that is not JSON:", p);
      return;
    }
    if (h.ref !== void 0) {
      const f = this._pending.get(String(h.ref));
      if (!f) return;
      this._pending.delete(f.ref), h.ok ? this._resolve(f, h.content, h.message || null) : this._fail(f, h.status || 0, h.error, h.data);
      return;
    }
    h.type === "changes" && I(this.dom, "ashlar-websocket-connector:fetched", {
      data: { data: h.data || [], deleted: h.deleted || [], synced_at: h.synced_at },
      since: null,
      meta: null
    });
  }, m.prototype._resolve = function(p, h, f) {
    const v = p.detail, l = v.meta || null, g = this.dom;
    if (p.type === "sync")
      I(g, "ashlar-websocket-connector:fetched", { data: h, since: v.since, meta: l });
    else if (p.type === "query") {
      const A = v.query || {}, S = h || {};
      I(g, "ashlar-websocket-connector:fetched", {
        data: S.data || [],
        total: S.total,
        filtered: S.filtered,
        offset: A.offset,
        queryGen: A.queryGen,
        meta: l
      });
    } else p.type === "create" ? I(g, "ashlar-websocket-connector:created", { record: h, tempId: v.tempId, message: f, meta: l }) : p.type === "update" ? I(g, "ashlar-websocket-connector:updated", { record: h, id: v.id, message: f, meta: l }) : p.type === "delete" ? I(g, "ashlar-websocket-connector:deleted", { response: h, id: v.id, message: f, meta: l }) : I(g, "ashlar-websocket-connector:bulk-deleted", { response: h, ids: v.ids, message: f, meta: l });
  }, m.prototype._fail = function(p, h, f, v) {
    const l = p.detail;
    I(this.dom, "ashlar-websocket-connector:error", {
      action: p.type,
      error: f,
      status: h,
      data: v || null,
      conflictData: h === 409 && v || null,
      since: l.since,
      id: l.id,
      ids: l.ids,
      tempId: l.tempId,
      meta: l.meta || null
    });
  }, m.prototype._failAll = function(p, h) {
    for (let f = 0; f < p.length; f++) this._fail(p[f], 0, h, null);
  }, m.prototype._failPending = function(p) {
    const h = Array.from(this._pending.values());
    this._pending.clear(), this._failAll(h, p);
  }, m.prototype.destroy = function() {
    if (this.dom[e]) {
      for (const p in r) this.dom.removeEventListener(p, this._onRequest);
      clearTimeout(this._timer), this._timer = null, this._socket && (this._socket.onopen = this._socket.onmessage = this._socket.onclose = null, this._socket.close(1e3, "destroy"), this._socket = null), this._pending.clear(), this._held = [], delete this.dom[e], delete this.dom[n];
    }
  }, z(t, e, m, "ashlar-websocket-connector", {
    attributes: o
  });
})();
function _s(t) {
  return t = t || {}, {
    sort: t.sort,
    filters: t.filters,
    search: t.search,
    offset: t.offset,
    limit: t.limit,
    queryGen: t.queryGen
  };
}
function bs(t, e) {
  const n = !t || !!t.initializationError, a = !!(t && t.noLocalQuery);
  return e && (n || !t.canServe || a) ? "remote" : t && !t.initializationError ? "store" : "none";
}
function ys(t, e) {
  const n = t || {}, a = e || {}, d = n.filters && typeof n.filters == "object" ? n.filters : {}, c = a.filters && typeof a.filters == "object" ? a.filters : {};
  return {
    offset: n.offset,
    limit: n.limit,
    queryGen: n.queryGen,
    filters: Object.assign({}, d, c),
    search: a.search || n.search || "",
    sort: a.sort || n.sort || null
  };
}
class vs {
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
    const d = this._pending.get(a);
    return d ? (this._pending.delete(a), n ? d.reject(e.error || new Error("Store mutation failed")) : d.resolve(e), !0) : !1;
  }
}
(function() {
  const t = "data-ashlar-data-coordinator", e = "ashlarDataCoordinator", n = "data-ashlar-data-coordinator-scope";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const a = "data-ashlar-data-coordinator-search", d = "data-ashlar-data-coordinator-filters", c = "data-ashlar-data-coordinator-sort-field", i = "data-ashlar-data-coordinator-sort-direction", o = {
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
  }, s = J(o), r = [
    ["[data-ashlar-table-source]", "data-ashlar-table-source", "table"],
    ["[data-ashlar-list-source]", "data-ashlar-list-source", "list"],
    ["[data-ashlar-chart-source]", "data-ashlar-chart-source", "chart"],
    ["[data-ashlar-options]", "data-ashlar-options", "options"],
    ["[data-ashlar-stat]", "data-ashlar-stat", "stat"]
  ];
  function u(g) {
    const A = g.getAttribute("data-ashlar-data-coordinator-connector");
    if (A) return g.querySelector(A) || document.querySelector(A) || document.getElementById(A);
    const S = g.querySelector("[data-ashlar-connector], [data-ashlar-api-connector], [data-ashlar-couchdb-connector], [data-ashlar-websocket-connector]");
    if (S) return S;
    for (const C of g.querySelectorAll("*")) {
      if (C.ashlarConnector) return C;
      for (const q of C.attributes) if (q.name.startsWith("data-ashlar-") && q.name.endsWith("-connector")) return C;
    }
    return null;
  }
  function m(g) {
    var S;
    if (!g) return "ashlar-connector";
    if ((S = g.ashlarConnector) != null && S.namespace) return g.ashlarConnector.namespace;
    const A = g.getAttribute("data-ashlar-connector");
    if (A && A !== "true") return A.startsWith("ashlar-") ? A : "ashlar-" + A + (A.endsWith("-connector") ? "" : "-connector");
    for (const C of g.attributes) if (C.name.startsWith("data-ashlar-") && C.name.endsWith("-connector")) return C.name.replace(/^data-/, "");
    return "ashlar-connector";
  }
  function p(g) {
    const A = this;
    return this.dom = g, X(this, g, s), this._name || j("[ashlar-data-coordinator] missing id — the coordinator cannot be addressed", g), g[e] = this, this._destroyed = !1, this.mapper = null, this._unsubs = [], this._boundQueries = /* @__PURE__ */ new WeakMap(), this._mutationReceipts = new vs(), this._delivering = !1, this._queueQueryRefresh = Ot(() => {
      A._destroyed || A._refreshAll(null, !0);
    }), this.refreshMapper(), h(this), this._checkInitialSync(), this;
  }
  p.prototype._noAutosync = function(g) {
    var A;
    return this.dom.hasAttribute("data-ashlar-data-coordinator-no-autosync") || !!((A = g.storeEl) != null && A.hasAttribute("data-ashlar-data-store-no-autosync"));
  }, p.prototype._isStale = function(g) {
    var S, C;
    const A = this.dom.getAttribute("data-ashlar-data-coordinator-stale") || ((S = g.storeEl) == null ? void 0 : S.getAttribute("data-ashlar-data-store-stale"));
    return A === "never" || A === "-1" ? !1 : !((C = g.store) != null && C.lastSyncedAt) || Date.now() / 1e3 - g.store.lastSyncedAt > (parseInt(A, 10) || 300);
  }, p.prototype._checkInitialSync = function() {
    const g = this, A = this.findChildren();
    A.store && Promise.resolve(A.store.ready).then(() => {
      if (g._destroyed) return;
      const S = g.findChildren();
      S.store && S.connector && !g._noAutosync(S) && !S.store.isSyncing && (!S.store.hasCache || g._isStale(S)) && I(S.storeEl, "ashlar-data-store:request-force-sync");
    }).catch((S) => g._reportError("store-initialize", S, null));
  }, p.prototype.refreshMapper = function() {
    var S, C;
    const g = this.dom.getAttribute("data-ashlar-data-coordinator-mapper") || this.dom.id, A = g && ((C = (S = window.Ashlar) == null ? void 0 : S.getDataMapper) == null ? void 0 : C.call(S, g)) || null;
    this.mapper = { ingress: (A == null ? void 0 : A.ingress) || ((q) => q), egress: (A == null ? void 0 : A.egress) || ((q) => q) };
  }, p.prototype.findChildren = function() {
    const g = this.dom.querySelector("[data-ashlar-data-store]"), A = u(this.dom), S = this.dom.querySelector("[data-ashlar-api-queue]");
    return { storeEl: g, connectorEl: A, queueEl: S, store: (g == null ? void 0 : g.ashlarDataStore) || null, connector: (A == null ? void 0 : A.ashlarConnector) || (A == null ? void 0 : A.ashlarApiConnector) || (A == null ? void 0 : A.ashlarCouchDbConnector) || (A == null ? void 0 : A.ashlarWebsocketConnector) || null, queue: (S == null ? void 0 : S.ashlarApiQueue) || null };
  }, p.prototype._fanOutRemote = function(g, A, S, C) {
    this._destroyed || (this.refreshMapper(), g.queue ? I(g.queueEl, "ashlar-api-queue:request-enqueue", S) : g.connector && I(g.connectorEl, m(g.connectorEl) + ":request-" + A, C));
  }, p.prototype._fanOutCreate = function(g, A, S) {
    const C = "_temp_" + ht(), q = this.mapper.egress(A);
    g.storeEl && I(g.storeEl, "ashlar-data-store:request-create", { tempId: C, data: q }), this._fanOutRemote(g, "create", { chainKey: C, op: "create", targetId: null, payload: q, expectedVersion: null, meta: { tempId: C, action: S } }, { data: q, url: S, meta: { entryId: ht(), queued: !1, op: "create", tempId: C } });
  }, p.prototype._fanOutUpdate = function(g, A, S, C, q) {
    const y = this, b = (E) => {
      if (y._destroyed) return;
      const w = y.mapper.egress(S);
      g.storeEl && I(g.storeEl, "ashlar-data-store:request-update", { id: A, data: w }), y._fanOutRemote(g, "update", { chainKey: A, op: "update", targetId: A, payload: w, expectedVersion: C, meta: { id: A, action: q, snapshot: E } }, { id: A, data: w, expected_version: C, url: q, meta: { entryId: ht(), queued: !1, op: "update", id: A, snapshot: E } });
    };
    g.store && typeof g.store.getById == "function" ? g.store.getById(A).then((E) => b(E ? Object.assign({}, E) : null)).catch(() => b(null)) : b(null);
  }, p.prototype._fanOutDelete = function(g, A) {
    const S = this, C = (q) => {
      S._destroyed || (g.storeEl && I(g.storeEl, "ashlar-data-store:request-delete", { id: A }), S._fanOutRemote(g, "delete", { chainKey: A, op: "delete", targetId: A, payload: null, expectedVersion: null, meta: { id: A, snapshot: q } }, { id: A, meta: { entryId: ht(), queued: !1, op: "delete", id: A, snapshot: q } }));
    };
    g.store && typeof g.store.getById == "function" ? g.store.getById(A).then((q) => C(q ? Object.assign({}, q) : null)).catch(() => C(null)) : C(null);
  }, p.prototype._fanOutBulkDelete = function(g, A) {
    const S = A.join(",");
    g.storeEl && I(g.storeEl, "ashlar-data-store:request-bulk-delete", { ids: A }), this._fanOutRemote(g, "bulk-delete", { chainKey: S, op: "bulk-delete", targetId: null, payload: { ids: A }, expectedVersion: null, meta: { bulkKey: S, ids: A } }, { ids: A, meta: { entryId: ht(), queued: !1, op: "bulk-delete", bulkKey: S } });
  }, p.prototype._requestStoreMutation = function(g, A, S) {
    if (!g.storeEl) return Promise.reject(new Error("Store element not found"));
    const C = ht(), q = this._mutationReceipts.wait(C);
    return I(g.storeEl, "ashlar-data-store:request-" + A, Object.assign({}, S, { requestId: C })), q;
  }, p.prototype._reportError = function(g, A, S) {
    this._destroyed || I(this.dom, "ashlar-data-coordinator:error", { operation: g, error: A, meta: S || null });
  }, p.prototype._owns = function(g) {
    var S;
    const A = this._name || ((S = this.findChildren().storeEl) == null ? void 0 : S.id);
    return !!g && g === A;
  }, p.prototype._currentQuery = function() {
    const g = this.dom.getAttribute(c), A = this.dom.getAttribute(i), S = new URLSearchParams(this.dom.getAttribute(d) || ""), C = {};
    for (const q of new Set(S.keys())) C[q] = S.getAll(q);
    return { search: this.dom.getAttribute(a) || "", filters: C, sort: g && A ? { field: g, direction: A } : null };
  }, p.prototype._refreshAll = function(g, A) {
    for (const [S, C, q] of r)
      for (const y of this.dom.ownerDocument.querySelectorAll(S))
        if (this._owns(y.getAttribute(C))) {
          if ((q === "table" || q === "list") && y.hasAttribute(q === "table" ? "data-ashlar-table-window" : "data-ashlar-list-window")) {
            I(y, "ashlar-" + q + (A ? ":request-invalidate" : ":request-revalidate"), { query: this._currentQuery() });
            continue;
          }
          this._serveElement(y, q, null, g);
        }
  }, p.prototype._deliverWrites = function() {
    var A;
    if (this._delivering) return;
    this._delivering = !0;
    const g = this;
    Promise.resolve((A = this.findChildren().store) == null ? void 0 : A.settled).then(() => {
      g._delivering = !1, g._destroyed || g._refreshAll(null, !1);
    });
  }, p.prototype._currentRead = function(g) {
    if (this._destroyed || !g.targetEl) return !1;
    const A = this._boundQueries.get(g.targetEl);
    return A && !this._owns(g.targetEl.getAttribute(A.attr)) ? !1 : g.requestId != null ? (A == null ? void 0 : A.requestId) === g.requestId : g.queryGen == null || (A == null ? void 0 : A.queryGen) == null || A.queryGen === g.queryGen;
  }, p.prototype._deliverRows = function(g, A, S, C) {
    const { targetEl: q, kind: y, offset: b, queryGen: E } = g;
    if (this._currentRead(g) && (b == null && I(q, "ashlar-" + y + ":set-loading", { loading: !1, queryGen: E }), this._currentRead(g))) {
      const w = { data: A, total: S, filtered: C, offset: b, queryGen: E };
      (y === "list" || y === "table") && typeof g.search == "string" && (w.search = g.search), I(q, "ashlar-" + y + ":set-data", w);
    }
  }, p.prototype._serveElement = function(g, A, S, C) {
    const q = this.findChildren(), y = q.store, b = this._boundQueries.get(g), E = S || b || {}, w = S ? S.queryGen : void 0, T = E.offset != null && (b == null ? void 0 : b.offset) != null && w === b.queryGen ? b.requestId : ht(), L = r.find(([, , F]) => F === A)[1];
    this._boundQueries.set(g, { ...E, queryGen: w, attr: L, requestId: T });
    const k = ys(E, this._currentQuery()), x = { targetEl: g, kind: A, offset: E.offset, limit: E.limit, queryGen: w, requestId: T };
    (A === "list" || A === "table") && (x.search = k.search);
    const D = () => this._currentRead(x), O = this;
    return Promise.resolve(y == null ? void 0 : y.ready).then(() => {
      if (!D()) return;
      const F = bs(y, q.connector);
      if (A === "table" || A === "list" || A === "chart") {
        if (F === "remote") {
          I(g, "ashlar-" + A + ":set-loading", { loading: !0, queryGen: x.queryGen }), D() && I(q.connectorEl, m(q.connectorEl) + ":request-query", { query: k, meta: x });
          return;
        }
        return F !== "store" ? I(g, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: x.queryGen }) : y.getAll(k).then((P) => O._deliverRows(x, P.data, (C == null ? void 0 : C.total) ?? P.total, (C == null ? void 0 : C.filtered) ?? P.filtered));
      }
      if (A === "options") {
        if (F === "remote") return I(q.connectorEl, m(q.connectorEl) + ":request-query", { query: {}, meta: x });
        if (F === "store") return y.getAll({}).then((P) => D() && I(g, "ashlar-options:set-data", { data: P.data }));
      }
      if (A === "stat") {
        let P = S == null ? void 0 : S.filters;
        if (!P) {
          const H = g.getAttribute("data-ashlar-stat-filter");
          if (H != null && H.includes(":")) {
            const U = H.split(":");
            P = { [U[0].trim()]: [U.slice(1).join(":").trim()] };
          }
        }
        if (F === "remote") return I(q.connectorEl, m(q.connectorEl) + ":request-query", { query: { filters: P }, meta: x });
        if (F === "store") return y.count(P).then((H) => D() && I(g, "ashlar-stat:set-count", { count: H }));
      }
    }).catch((F) => {
      D() && (f(x), O._reportError(A + "-query", F, { targetEl: g, kind: A }));
    });
  };
  function h(g) {
    const A = g._unsubs = [], S = (k, x, D) => {
      k.addEventListener(x, D), A.push(() => k.removeEventListener(x, D));
    };
    S(g.dom, "ashlar-data-store:request-remote-sync", (k) => {
      var D;
      g.refreshMapper();
      const x = g.findChildren();
      x.store && x.connector && I(x.connectorEl, m(x.connectorEl) + ":request-sync", { since: (D = k.detail) == null ? void 0 : D.since, meta: { op: "sync" } });
    });
    const C = (k) => typeof k == "string" || Number.isFinite(k), q = (k) => k && typeof k == "object" && !Array.isArray(k);
    S(g.dom, "ashlar-data-coordinator:request-create", ({ detail: k }) => {
      q(k == null ? void 0 : k.data) && g._fanOutCreate(g.findChildren(), k.data, k.action);
    }), S(g.dom, "ashlar-data-coordinator:request-update", ({ detail: k }) => {
      C(k == null ? void 0 : k.id) && q(k.data) && g._fanOutUpdate(g.findChildren(), k.id, k.data, k.expected_version, k.action);
    }), S(g.dom, "ashlar-data-coordinator:request-delete", ({ detail: k }) => {
      C(k == null ? void 0 : k.id) && g._fanOutDelete(g.findChildren(), k.id);
    }), S(g.dom, "ashlar-data-coordinator:request-bulk-delete", ({ detail: k }) => {
      Array.isArray(k == null ? void 0 : k.ids) && k.ids.length && k.ids.every(C) && g._fanOutBulkDelete(g.findChildren(), k.ids);
    }), S(g.dom, "ashlar-api-queue:send", (k) => g._onQueueSend(k.detail || {})), S(g.dom, "ashlar-api-queue:failed", (k) => {
      var x;
      return g._reportError("queue-failed", ((x = k == null ? void 0 : k.detail) == null ? void 0 : x.error) || new Error("Queue failed"), (k == null ? void 0 : k.detail) || null);
    }), S(g.dom, "ashlar-data-store:initialized", (k) => {
      var D;
      const x = g.findChildren();
      x.store && !x.store.initializationError && x.connector && !g._noAutosync(x) && !x.store.isSyncing && (!((D = k.detail) != null && D.hasCache) || g._isStale(x)) && I(x.storeEl, "ashlar-data-store:request-force-sync");
    });
    const y = () => {
      const k = g.findChildren();
      k.store && !k.store.initializationError && k.connector && !g._noAutosync(k) && k.store.isInitialized && !k.store.isSyncing && I(k.storeEl, "ashlar-data-store:request-force-sync");
    };
    S(g.dom, "ashlar-websocket-connector:connected", y), S(document, "submit", (k) => g._onFormSubmit(k));
    const b = (k, x, D) => {
      var O;
      g._owns(k.target.getAttribute(D)) && g._serveElement(k.target, x, x === "stat" ? { filters: ((O = k.detail) == null ? void 0 : O.filters) || null } : x === "options" ? null : _s(k.detail || {}), null);
    };
    S(document, "ashlar-table:request-data", (k) => b(k, "table", "data-ashlar-table-source")), S(document, "ashlar-list:request-data", (k) => b(k, "list", "data-ashlar-list-source")), S(document, "ashlar-chart:request-data", (k) => b(k, "chart", "data-ashlar-chart-source")), S(document, "ashlar-options:request-data", (k) => b(k, "options", "data-ashlar-options")), S(document, "ashlar-stat:request-count", (k) => b(k, "stat", "data-ashlar-stat"));
    const E = (k) => {
      g._mutationReceipts.resolve(k.detail), g._refreshAll(null, !1);
    }, w = (k) => {
      g._mutationReceipts.resolve(k.detail), g._deliverWrites();
    };
    S(g.dom, "ashlar-data-store:ready", E), S(g.dom, "ashlar-data-store:created", w), S(g.dom, "ashlar-data-store:updated", w), S(g.dom, "ashlar-data-store:deleted", w), S(g.dom, "ashlar-data-store:mutation-error", (k) => g._mutationReceipts.reject(k.detail)), S(g.dom, "ashlar-data-store:synced", (k) => {
      var x;
      (x = k.detail) != null && x.changed && g._refreshAll(k.detail.meta, !1);
    }), S(g.dom, "ashlar-search:change", (k) => {
      var D;
      k.preventDefault();
      const x = ((D = k.detail) == null ? void 0 : D.term) != null ? k.detail.term : "";
      x !== (g.dom.getAttribute(a) || "") && g.dom.setAttribute(a, x);
    }), S(g.dom, "ashlar-filter:change", (k) => {
      var U;
      k.preventDefault();
      const x = (U = k.detail) == null ? void 0 : U.key;
      if (!x) return;
      const D = (k.detail.values || []).slice(), O = g._currentQuery().filters, F = O[x];
      if (F ? F.length === D.length && F.every((K, V) => K === D[V]) : !D.length) return;
      D.length ? O[x] = D : delete O[x];
      const P = new URLSearchParams();
      Object.keys(O).forEach((K) => O[K].forEach((V) => P.append(K, V)));
      const H = P.toString();
      H ? g.dom.setAttribute(d, H) : g.dom.removeAttribute(d);
    }), S(g.dom, "ashlar-sort:change", (k) => {
      var P, H;
      k.preventDefault();
      const x = (P = k.detail) == null ? void 0 : P.field, D = (H = k.detail) == null ? void 0 : H.direction, O = x && D && D !== "none" ? { field: x, direction: D } : null, F = g._currentQuery().sort;
      !F && !O || F && O && F.field === O.field && F.direction === O.direction || (O ? (g.dom.setAttribute(c, O.field), g.dom.setAttribute(i, O.direction)) : (g.dom.removeAttribute(c), g.dom.removeAttribute(i)));
    });
    const _ = /* @__PURE__ */ new Set(["ashlar-api-connector", "ashlar-couchdb-connector", "ashlar-websocket-connector", "ashlar-connector"]), T = g.findChildren().connectorEl;
    if (T) {
      const k = m(T);
      _.add(k), S(g.dom, k + ":connected", y);
    }
    const L = () => {
      const k = g.findChildren().store;
      (!k || k.initializationError) && g._refreshAll(null, !1);
    };
    _.forEach((k) => {
      S(g.dom, k + ":fetched", (x) => g._reconcileServerFetch(x.detail).catch((D) => {
        var F;
        const O = (F = x.detail) == null ? void 0 : F.meta;
        if (O != null && O.kind) {
          if (!g._currentRead(O)) return;
          f(O);
        }
        g._reportError("connector-fetch", D, O);
      })), S(g.dom, k + ":created", (x) => g._reconcileServerMutation("create", x.detail)), S(g.dom, k + ":updated", (x) => g._reconcileServerMutation("update", x.detail)), S(g.dom, k + ":deleted", (x) => g._reconcileServerMutation("ack", x.detail)), S(g.dom, k + ":bulk-deleted", (x) => g._reconcileServerMutation("ack", x.detail)), S(g.dom, k + ":created", L), S(g.dom, k + ":updated", L), S(g.dom, k + ":deleted", L), S(g.dom, k + ":bulk-deleted", L), S(g.dom, k + ":error", (x) => g._reconcileServerMutation("error", x.detail));
    });
  }
  p.prototype._onQueueSend = function(g) {
    this.refreshMapper();
    const A = this.findChildren();
    if (!A.connector || !A.queue) return;
    const S = g.meta || {}, C = m(A.connectorEl), q = g.idempotencyKey || g.entryId, y = {
      create: () => I(A.connectorEl, C + ":request-create", { data: g.payload, url: S.action || null, idempotencyKey: q, meta: { entryId: g.entryId, queued: !0, op: "create", tempId: S.tempId } }),
      update: () => I(A.connectorEl, C + ":request-update", { id: g.targetId, data: g.payload, expected_version: g.expectedVersion, url: S.action || null, idempotencyKey: q, meta: { entryId: g.entryId, queued: !0, op: "update", id: g.targetId } }),
      delete: () => I(A.connectorEl, C + ":request-delete", { id: g.targetId, idempotencyKey: q, meta: { entryId: g.entryId, queued: !0, op: "delete", id: g.targetId } }),
      "bulk-delete": () => {
        var b;
        return I(A.connectorEl, C + ":request-bulk-delete", { ids: ((b = g.payload) == null ? void 0 : b.ids) || [], idempotencyKey: q, meta: { entryId: g.entryId, queued: !0, op: "bulk-delete", bulkKey: S.bulkKey } });
      }
    };
    y[g.op] && y[g.op]();
  }, p.prototype._onFormSubmit = function(g) {
    const A = g.target;
    if (g.defaultPrevented) return;
    const S = A.hasAttribute(n) ? A.getAttribute(n) : null;
    if (S === null || (S ? !this._owns(S) : A.closest("[" + t + "]") !== this.dom)) return;
    const C = hr(A);
    if (C !== "POST" && C !== "PUT" && C !== "PATCH") return;
    g.preventDefault();
    const q = pn(A);
    delete q._method, delete q._token;
    const y = q.id, b = q.expected_version, E = A.getAttribute("action") || "", w = this.findChildren();
    delete q.id, delete q.expected_version, C === "POST" ? this._fanOutCreate(w, q, E) : this._fanOutUpdate(w, y, q, b, E);
  };
  function f({ targetEl: g, kind: A, offset: S, queryGen: C }) {
    A !== "table" && A !== "list" && A !== "chart" || (S != null && I(g, "ashlar-" + A + ":page-failed", { offset: S, queryGen: C }), I(g, "ashlar-" + A + ":set-loading", { loading: !1, queryGen: C }));
  }
  p.prototype._reconcileServerFetch = async function(g) {
    if (!g) return;
    const A = g.meta || {}, S = this.findChildren(), C = g.data;
    if (A.kind && !this._currentRead(A)) return;
    this.refreshMapper();
    const q = Array.isArray(C) ? C : (C == null ? void 0 : C.data) || [];
    if (!Array.isArray(q)) return;
    const y = Array.isArray(C == null ? void 0 : C.deleted) ? C.deleted : [], b = Array.isArray(C) ? Math.floor(Date.now() / 1e3) : (C == null ? void 0 : C.synced_at) ?? (C == null ? void 0 : C.since) ?? Math.floor(Date.now() / 1e3), E = q.map((x) => this.mapper.ingress(x)), w = !S.store || S.store.initializationError;
    if (w && !A.kind) return;
    if (!A.kind) return I(S.storeEl, "ashlar-data-store:request-apply-sync", {
      records: E,
      deletedIds: y,
      syncedAt: b,
      meta: { total: g.total, filtered: g.filtered }
    });
    const { targetEl: _, kind: T } = A;
    let L = E;
    w || I(S.storeEl, "ashlar-data-store:request-apply-query", {
      records: E,
      meta: { total: g.total },
      respondWith: (x) => {
        L = x;
      }
    });
    const k = await L;
    if (this._currentRead(A))
      if (T === "table" || T === "list" || T === "chart")
        this._deliverRows({ ...A, offset: g.offset ?? A.offset }, k, g.total ?? k.length, g.filtered ?? k.length);
      else if (T === "options") {
        const x = w ? k : (await S.store.getAll({})).data;
        this._currentRead(A) && I(_, "ashlar-options:set-data", { data: x });
      } else T === "stat" && I(_, "ashlar-stat:set-count", { count: g.filtered ?? g.total ?? E.length });
  }, p.prototype._reconcileServerMutation = function(g, A) {
    var q;
    if (!A) return;
    const S = this.findChildren(), C = A.meta || {};
    if (g === "create") {
      if (!A.record) return this._reportError("create-empty-response", new Error("Create response missing record payload"), C);
      const y = this.mapper.ingress(A.record);
      (S.storeEl ? this._requestStoreMutation(S, "update", { id: C.tempId, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:resolve-create", { entryId: C.entryId, oldKey: C.tempId, newId: y.id });
      }).catch((b) => this._reportError("create-reconcile", b, C));
    } else if (g === "update") {
      const y = A.record ? this.mapper.ingress(A.record) : null;
      (S.storeEl && y ? this._requestStoreMutation(S, "update", { id: C.id, data: y }) : Promise.resolve()).then(() => {
        !this._destroyed && C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
      }).catch((b) => this._reportError("update-reconcile", b, C));
    } else if (g === "ack")
      C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:ack", { entryId: C.entryId });
    else if (g === "error") {
      const y = A.status || ((q = A.error) == null ? void 0 : q.status) || 0;
      if (C.kind)
        return this._currentRead(C) ? (f(C), this._reportError("connector-error", A.error || A, C)) : void 0;
      C.queued && S.queue && I(S.queueEl, "ashlar-api-queue:nack", { entryId: C.entryId, reason: y === 401 || y === 419 ? "auth" : y === 0 || y >= 500 ? "retry" : "drop" }), S.storeEl && (I(S.storeEl, "ashlar-data-store:request-sync-failed", { error: A.error || A, status: y }), C.queued || (C.op === "update" && C.snapshot ? I(S.storeEl, "ashlar-data-store:request-update", { id: C.id, data: C.snapshot }) : C.op === "create" && C.tempId ? I(S.storeEl, "ashlar-data-store:request-delete", { id: C.tempId }) : C.op === "delete" && C.snapshot && I(S.storeEl, "ashlar-data-store:request-create", { tempId: C.id, data: C.snapshot }))), this._reportError("connector-error", A.error || A, C);
    }
  }, p.prototype.destroy = function() {
    var g;
    if (this.dom[e]) {
      for (this._destroyed = !0; (g = this._unsubs) != null && g.length; ) this._unsubs.pop()();
      this._unsubs = this._boundQueries = this._queueQueryRefresh = null, this._mutationReceipts.close(new Error("Data coordinator destroyed")), this._mutationReceipts = null, delete this.dom[e];
    }
  };
  function v(g, A) {
    const S = g[e];
    if (S) {
      if (A === "data-ashlar-data-coordinator-mapper") S.refreshMapper();
      else if (A === a || A === d || A === c || A === i) {
        if (A === a) {
          const C = g.getAttribute(a) || "";
          g.hasAttribute("data-ashlar-search") && g.getAttribute("data-ashlar-search") !== C && g.setAttribute("data-ashlar-search", C);
        }
        S._queueQueryRefresh();
      }
    }
  }
  const l = z(t, e, p, "ashlar-data-coordinator", {
    attributes: o
  });
  l.init = l;
})();
const ws = "ashlar_api_queue", As = 2, et = "outbox", st = "_queue_meta";
function ct(t, e) {
  return t.error || new Error(e);
}
function Ht(t, e) {
  return t.bound([e, -1 / 0], [e, 1 / 0]);
}
function sr(t) {
  return "seq:" + t;
}
function ge(t) {
  return "paused:" + t;
}
function or(t) {
  t.leaseOwner = null, t.leaseUntil = 0;
}
function Es(t, e, n) {
  return typeof t != "string" || t.indexOf(e) === -1 ? t : t.split(e).join(n);
}
function Ss(t, e, n, a) {
  const d = /* @__PURE__ */ new Map(), c = [], i = [];
  for (const o of t || [])
    d.has(o.chainKey) || d.set(o.chainKey, []), d.get(o.chainKey).push(o);
  return d.forEach((o, s) => {
    o.sort((u, m) => u.seq - m.seq);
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
      r.status = "inflight", r.leaseOwner = e, r.leaseUntil = a + n, r.updatedAt = a, c.push(r);
    }
  }), { entries: c, wakeups: i };
}
function Ts(t, e, n, a, d) {
  const c = [], i = [];
  for (const o of t || []) {
    if (o.entryId === e) {
      i.push(o.entryId);
      continue;
    }
    o.chainKey === n && (o.chainKey = a, o.targetId === n && (o.targetId = a), o.meta && o.meta.id === n && (o.meta.id = a), o.meta && typeof o.meta.action == "string" && (o.meta.action = Es(o.meta.action, n, a)), o.updatedAt = d, c.push(o));
  }
  return { changed: c, deleted: i };
}
class ks {
  constructor(e) {
    e = e || {}, this.indexedDB = e.indexedDB || globalThis.indexedDB, this.keyRange = e.IDBKeyRange || globalThis.IDBKeyRange, this.dbName = e.dbName || ws, this.now = e.now || (() => Date.now()), this.uuid = e.uuid || (() => crypto.randomUUID()), this._db = null, this._ready = null;
  }
  open() {
    return this._ready ? this._ready : !this.indexedDB || !this.keyRange ? Promise.resolve(null) : (this._ready = new Promise((e, n) => {
      const a = this.indexedDB.open(this.dbName, As);
      a.onupgradeneeded = (d) => {
        const c = d.target.result;
        let i;
        c.objectStoreNames.contains(et) ? i = d.target.transaction.objectStore(et) : i = c.createObjectStore(et, { keyPath: "entryId" }), i.indexNames.contains("by_scope_chain") || i.createIndex("by_scope_chain", ["scope", "chainKey"], { unique: !1 }), i.indexNames.contains("by_scope_seq") || i.createIndex("by_scope_seq", ["scope", "seq"], { unique: !1 }), c.objectStoreNames.contains(st) || c.createObjectStore(st, { keyPath: "key" });
      }, a.onerror = () => n(ct(a, "Queue database open failed")), a.onsuccess = (d) => {
        this._db = d.target.result, this._db.onversionchange = () => this.close(), e(this._db);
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
    return this.open().then((n) => n ? new Promise((a, d) => {
      const i = n.transaction(et, "readonly").objectStore(et).index("by_scope_seq").getAll(Ht(this.keyRange, e));
      i.onsuccess = () => a(i.result || []), i.onerror = () => d(ct(i, "Queue scope read failed"));
    }) : []);
  }
  enqueue(e, n) {
    return n = n || {}, this.open().then((a) => a ? new Promise((d, c) => {
      const i = a.transaction([st, et], "readwrite"), o = i.objectStore(st), s = i.objectStore(et), r = sr(e);
      let u = null;
      const m = (h) => {
        const f = h + 1;
        u = {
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
        }, o.put({ key: r, value: f }), s.put(u);
      }, p = o.get(r);
      p.onerror = () => c(ct(p, "Queue sequence read failed")), p.onsuccess = () => {
        const h = p.result;
        if (h && typeof h.value == "number") {
          m(h.value);
          return;
        }
        const f = s.index("by_scope_seq").getAll(Ht(this.keyRange, e));
        f.onerror = () => c(ct(f, "Queue sequence migration failed")), f.onsuccess = () => {
          const v = (f.result || []).reduce((l, g) => Math.max(l, g.seq || 0), 0);
          m(v);
        };
      }, i.oncomplete = () => d(u), i.onerror = () => c(i.error || new Error("Queue enqueue transaction failed")), i.onabort = () => c(i.error || new Error("Queue enqueue transaction aborted"));
    }) : null);
  }
  claimReady(e, n, a) {
    return this.open().then((d) => d ? new Promise((c, i) => {
      const o = d.transaction(et, "readwrite"), s = o.objectStore(et), r = s.index("by_scope_seq").getAll(Ht(this.keyRange, e)), u = this.now();
      let m = { entries: [], wakeups: [] };
      r.onerror = () => i(ct(r, "Queue claim read failed")), r.onsuccess = () => {
        m = Ss(r.result || [], n, a, u);
        for (const p of m.entries) s.put(p);
      }, o.oncomplete = () => c(m), o.onerror = () => i(o.error || new Error("Queue claim transaction failed")), o.onabort = () => i(o.error || new Error("Queue claim transaction aborted"));
    }) : { entries: [], wakeups: [] });
  }
  ack(e, n) {
    return this._updateEntry(e, n, (a, d) => (d.delete(a.entryId), { status: "acked", entry: a }));
  }
  nack(e, n, a, d) {
    d = d || {};
    const c = d.maxAttempts || 8, i = d.backoff || [2e3, 5e3, 15e3, 6e4, 3e5];
    return this.open().then((o) => o ? new Promise((s, r) => {
      const u = o.transaction([et, st], "readwrite"), m = u.objectStore(et), p = u.objectStore(st), h = m.get(n);
      let f = null;
      h.onerror = () => r(ct(h, "Queue nack read failed")), h.onsuccess = () => {
        const v = h.result;
        if (!(!v || v.scope !== e)) {
          if (a === "drop") {
            m.delete(v.entryId), f = { status: "dropped", entry: v };
            return;
          }
          if (or(v), v.updatedAt = this.now(), a === "auth") {
            v.status = "pending", m.put(v), p.put({ key: ge(e), value: "auth" }), f = { status: "auth", entry: v };
            return;
          }
          if (a === "retry") {
            if (v.attempts = (v.attempts || 0) + 1, v.attempts >= c) {
              v.status = "failed", v.nextAttemptAt = 0, m.put(v), f = { status: "failed", entry: v };
              return;
            }
            const l = i[Math.min(v.attempts - 1, i.length - 1)];
            v.status = "pending", v.nextAttemptAt = this.now() + l, m.put(v), f = { status: "retry", entry: v, delay: l };
          }
        }
      }, u.oncomplete = () => s(f), u.onerror = () => r(u.error || new Error("Queue nack transaction failed")), u.onabort = () => r(u.error || new Error("Queue nack transaction aborted"));
    }) : null);
  }
  remap(e, n, a) {
    return this._remapTransaction(e, null, n, a);
  }
  resolveCreate(e, n, a, d) {
    return this._remapTransaction(e, n, a, d);
  }
  _remapTransaction(e, n, a, d) {
    return this.open().then((c) => c ? new Promise((i, o) => {
      const s = c.transaction(et, "readwrite"), r = s.objectStore(et), u = r.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let m = { changed: [], deleted: [] };
      u.onerror = () => o(ct(u, "Queue remap read failed")), u.onsuccess = () => {
        m = Ts(u.result || [], n, a, d, this.now());
        for (const p of m.deleted) r.delete(p);
        for (const p of m.changed) r.put(p);
      }, s.oncomplete = () => i(m.changed), s.onerror = () => o(s.error || new Error("Queue remap transaction failed")), s.onabort = () => o(s.error || new Error("Queue remap transaction aborted"));
    }) : []);
  }
  resetFailed(e) {
    return this.open().then((n) => n ? new Promise((a, d) => {
      const c = n.transaction(et, "readwrite"), i = c.objectStore(et), o = i.index("by_scope_seq").getAll(Ht(this.keyRange, e));
      let s = 0;
      o.onerror = () => d(ct(o, "Queue failed-entry read failed")), o.onsuccess = () => {
        for (const r of o.result || [])
          r.status === "failed" && (r.status = "pending", r.attempts = 0, r.nextAttemptAt = 0, r.updatedAt = this.now(), or(r), i.put(r), s++);
      }, c.oncomplete = () => a(s), c.onerror = () => d(c.error || new Error("Queue failed-entry reset failed")), c.onabort = () => d(c.error || new Error("Queue failed-entry reset aborted"));
    }) : 0);
  }
  getPaused(e) {
    return this.open().then((n) => n ? new Promise((a, d) => {
      const i = n.transaction(st, "readonly").objectStore(st).get(ge(e));
      i.onsuccess = () => {
        const o = i.result ? i.result.value : !1;
        a(o || !1);
      }, i.onerror = () => d(ct(i, "Queue pause-state read failed"));
    }) : !1);
  }
  setPaused(e, n) {
    return this.open().then((a) => {
      if (a)
        return new Promise((d, c) => {
          const i = a.transaction(st, "readwrite"), o = typeof n == "string" ? n : n ? "manual" : !1;
          i.objectStore(st).put({ key: ge(e), value: o }), i.oncomplete = () => d(), i.onerror = () => c(i.error || new Error("Queue pause-state write failed")), i.onabort = () => c(i.error || new Error("Queue pause-state write aborted"));
        });
    });
  }
  clear(e) {
    return this.open().then((n) => {
      if (n)
        return new Promise((a, d) => {
          const c = n.transaction([et, st], "readwrite"), o = c.objectStore(et).index("by_scope_seq").openCursor(Ht(this.keyRange, e));
          o.onsuccess = (s) => {
            const r = s.target.result;
            r && (r.delete(), r.continue());
          }, o.onerror = () => d(ct(o, "Queue clear failed")), c.objectStore(st).delete(sr(e)), c.objectStore(st).delete(ge(e)), c.oncomplete = () => a(), c.onerror = () => d(c.error || new Error("Queue clear transaction failed")), c.onabort = () => d(c.error || new Error("Queue clear transaction aborted"));
        });
    });
  }
  _updateEntry(e, n, a) {
    return this.open().then((d) => d ? new Promise((c, i) => {
      const o = d.transaction(et, "readwrite"), s = o.objectStore(et), r = s.get(n);
      let u = null;
      r.onerror = () => i(ct(r, "Queue entry read failed")), r.onsuccess = () => {
        const m = r.result;
        !m || m.scope !== e || (u = a(m, s));
      }, o.oncomplete = () => c(u), o.onerror = () => i(o.error || new Error("Queue entry transaction failed")), o.onabort = () => i(o.error || new Error("Queue entry transaction aborted"));
    }) : null);
  }
}
(function() {
  const t = "data-ashlar-api-queue", e = "ashlarApiQueue", n = [2e3, 5e3, 15e3, 6e4, 3e5], a = 8, d = 6e4;
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function c(r) {
    const u = r[e];
    u && u._drain();
  }
  const i = {
    "data-ashlar-api-queue": { type: "marker", description: "Mounts offline API synchronization queue backed by IndexedDB" },
    "data-ashlar-api-queue-online": { effect: c, type: "enum", values: ["true", "false"], fallback: "auto", description: "Network connectivity override (true/false, or auto-detect from navigator.onLine)" }
  }, o = new ks({
    indexedDB: window.indexedDB,
    IDBKeyRange: window.IDBKeyRange,
    uuid: ht
  });
  function s(r) {
    this.dom = r, r[e] = this;
    const u = r.closest("[data-ashlar-data-coordinator]");
    this.scope = r.id || (u ? u.id : null) || "default", this._paused = !1, this._timers = /* @__PURE__ */ new Map(), this._workerId = ht(), this._drainPromise = null, this._onlineHandler = () => this._drain(), this._bindEvents(), window.addEventListener("online", this._onlineHandler);
    const m = this;
    return o.open().then((p) => p ? o.getPaused(m.scope) : (j("[ashlar-api-queue] IndexedDB not available — queue disabled"), !1)).then((p) => {
      if (m._paused = !!p, m._paused) {
        const h = typeof p == "string" ? p : "auth";
        I(m.dom, "ashlar-api-queue:paused", { reason: h, restored: !0 });
      }
      return m._emitPendingCount();
    }).then(() => m._drain()).catch((p) => {
      console.error("[ashlar-api-queue] Initialization failed:", p), I(m.dom, "ashlar-api-queue:error", { operation: "initialize", error: p });
    }), this;
  }
  s.prototype._isOnline = function() {
    const r = this.dom.getAttribute("data-ashlar-api-queue-online");
    return r === "true" ? !0 : r === "false" ? !1 : navigator.onLine;
  }, s.prototype._emitPendingCount = function() {
    const r = this;
    return o.allForScope(r.scope).then((u) => (I(r.dom, "ashlar-api-queue:pending-count", { count: u.length, scope: r.scope }), u.length === 0 && I(r.dom, "ashlar-api-queue:drained", { scope: r.scope }), u));
  }, s.prototype._clearTimer = function(r) {
    const u = this._timers.get(r);
    u && (clearTimeout(u), this._timers.delete(r));
  }, s.prototype._scheduleTimer = function(r, u) {
    const m = Math.max(0, u), p = this._timers.get(r);
    p && clearTimeout(p);
    const h = this, f = setTimeout(() => {
      h._timers.delete(r), h._drain();
    }, m);
    this._timers.set(r, f);
  }, s.prototype._drain = function() {
    const r = this;
    return r._paused || !r._isOnline() ? Promise.resolve() : (r._drainPromise || (r._drainPromise = o.claimReady(r.scope, r._workerId, d).then((u) => {
      for (const m of u.wakeups)
        r._scheduleTimer(m.chainKey, m.at - Date.now());
      for (const m of u.entries)
        r._clearTimer(m.chainKey), I(r.dom, "ashlar-api-queue:send", {
          entryId: m.entryId,
          chainKey: m.chainKey,
          op: m.op,
          targetId: m.targetId,
          payload: m.payload,
          expectedVersion: m.expectedVersion,
          idempotencyKey: m.entryId,
          meta: m.meta
        });
    }).catch((u) => {
      console.error("[ashlar-api-queue] Drain failed:", u), I(r.dom, "ashlar-api-queue:error", { operation: "drain", error: u });
    }).finally(() => {
      r._drainPromise = null;
    })), r._drainPromise);
  }, s.prototype._onEnqueue = function(r) {
    const u = this;
    return o.enqueue(u.scope, r.detail || {}).then((m) => {
      if (m)
        return u._emitPendingCount().then((p) => (I(u.dom, "ashlar-api-queue:enqueued", {
          entryId: m.entryId,
          chainKey: m.chainKey,
          count: p.length
        }), u._drain()));
    }).catch((m) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "enqueue", error: m });
    });
  }, s.prototype._onAck = function(r) {
    const u = this, m = r.detail || {};
    return o.ack(u.scope, m.entryId).then(() => u._emitPendingCount()).then(() => u._drain()).catch((p) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "ack", entryId: m.entryId, error: p });
    });
  }, s.prototype._onNack = function(r) {
    const u = this, m = r.detail || {};
    return o.nack(u.scope, m.entryId, m.reason, {
      maxAttempts: a,
      backoff: n
    }).then((p) => {
      if (p)
        return p.status === "failed" ? I(u.dom, "ashlar-api-queue:failed", {
          entryId: p.entry.entryId,
          chainKey: p.entry.chainKey,
          attempts: p.entry.attempts
        }) : p.status === "retry" ? u._scheduleTimer(p.entry.chainKey, p.delay) : p.status === "auth" && (u._paused = !0, I(u.dom, "ashlar-api-queue:paused", { reason: "auth" }), I(u.dom, "ashlar-api-queue:auth-required", {
          entryId: p.entry.entryId,
          chainKey: p.entry.chainKey
        })), u._emitPendingCount().then(() => {
          if (p.status === "dropped") return u._drain();
        });
    }).catch((p) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "nack", entryId: m.entryId, error: p });
    });
  }, s.prototype._onRemap = function(r) {
    const u = this, m = r.detail || {};
    return o.remap(u.scope, m.oldKey, m.newId).catch((p) => {
      I(u.dom, "ashlar-api-queue:error", { operation: "remap", error: p });
    });
  }, s.prototype._onResolveCreate = function(r) {
    const u = this, m = r.detail || {};
    return o.resolveCreate(u.scope, m.entryId, m.oldKey, m.newId).then(() => u._emitPendingCount()).then(() => u._drain()).catch((p) => {
      I(u.dom, "ashlar-api-queue:error", {
        operation: "resolve-create",
        entryId: m.entryId,
        error: p
      });
    });
  }, s.prototype._onResume = function() {
    const r = this;
    return o.setPaused(r.scope, !1).then(() => (r._paused = !1, I(r.dom, "ashlar-api-queue:resumed", {}), r._drain())).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "resume", error: u });
    });
  }, s.prototype._onPause = function() {
    const r = this;
    return o.setPaused(r.scope, "manual").then(() => {
      r._paused = !0, I(r.dom, "ashlar-api-queue:paused", { reason: "manual" });
    }).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "pause", error: u });
    });
  }, s.prototype._onDrain = function() {
    const r = this;
    return o.resetFailed(r.scope).then(() => {
      const u = r._drainPromise;
      return u ? u.then(() => r._drain()) : r._drain();
    }).catch((u) => {
      I(r.dom, "ashlar-api-queue:error", { operation: "manual-drain", error: u });
    });
  }, s.prototype._onClear = function() {
    const r = this;
    return r._timers.forEach((u) => clearTimeout(u)), r._timers.clear(), o.clear(r.scope).then(() => {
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
  }, z(t, e, s, "ashlar-api-queue", {
    attributes: i
  });
})();
function _a(t) {
  if (t == null || t === "") return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function zt(t) {
  return String(Math.round(t * 1e3) / 1e3);
}
function Cs(t, e, n) {
  const a = _a(t);
  return a === null || a < 0 ? 0 : Math.min(a, Math.min(e, n) / 2);
}
function Ls(t) {
  if (typeof t != "string") return null;
  const e = t.trim().split(/[\s,]+/).map(Number);
  return e.length !== 4 || e.some((n) => !Number.isFinite(n)) || e[2] <= 0 || e[3] <= 0 ? null : { x: e[0], y: e[1], width: e[2], height: e[3] };
}
function xs(t) {
  if (!t || typeof t != "string") return null;
  const e = t.split(":"), n = e[0].trim();
  return n ? {
    field: n,
    direction: e[1] && e[1].trim().toLowerCase() === "desc" ? "desc" : "asc"
  } : null;
}
function qs(t, e) {
  e = e || {};
  const n = e.viewBox || { x: 0, y: 0, width: 1e3, height: 320 }, a = e.xField || "label", d = e.yField || "value", c = e.includeZero !== !1, i = Cs(e.padding, n.width, n.height), o = Array.isArray(t) ? t : [], s = [];
  for (let C = 0; C < o.length; C++) {
    const q = o[C] || {}, y = _a(q[d]);
    y !== null && s.push({
      record: q,
      sourceIndex: C,
      label: q[a] == null ? String(C + 1) : String(q[a]),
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
  let r = s[0].value, u = s[0].value;
  for (let C = 1; C < s.length; C++)
    s[C].value < r && (r = s[C].value), s[C].value > u && (u = s[C].value);
  let m = r, p = u;
  c && (m = Math.min(0, m), p = Math.max(0, p)), m === p && (p === 0 ? p = 1 : p > 0 ? m = 0 : p = 0);
  const h = Math.max(1, n.width - i * 2), f = Math.max(1, n.height - i * 2), v = p - m, l = n.y + n.height - i - (0 - m) / v * f, g = [];
  for (let C = 0; C < s.length; C++) {
    const q = s[C], y = s.length === 1 ? 0.5 : C / (s.length - 1), b = n.x + i + y * h, E = n.y + n.height - i - (q.value - m) / v * f;
    g.push({
      record: q.record,
      sourceIndex: q.sourceIndex,
      label: q.label,
      value: q.value,
      x: b,
      y: E,
      pointString: zt(b) + "," + zt(E)
    });
  }
  const A = g.map((C) => C.pointString).join(" ");
  let S = "";
  if (g.length > 0) {
    const C = g[0], q = g[g.length - 1], y = zt(C.x) + "," + zt(l), b = zt(q.x) + "," + zt(l);
    S = y + " " + A + " " + b;
  }
  return {
    points: g,
    linePoints: A,
    areaPoints: S,
    count: g.length,
    min: r,
    max: u,
    domainMin: m,
    domainMax: p,
    baselineY: l
  };
}
(function() {
  const t = "data-ashlar-chart", e = "ashlarChart", n = { x: 0, y: 0, width: 1e3, height: 320 };
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  function a(r) {
    const u = r[e];
    u && u.requestData();
  }
  function d(r) {
    const u = r[e];
    u && u._render();
  }
  const c = {
    "data-ashlar-chart": { prop: "name", type: "string", read: Q, fallback: "", effect: d, description: "Chart instance name or identifier" },
    "data-ashlar-chart-source": { type: "string", effect: a, description: "Source store or coordinator identifier" },
    "data-ashlar-chart-sort": { type: "string", effect: a, description: "Field name to sort chart series data by" },
    "data-ashlar-chart-type": { type: "enum", values: ["line", "bar", "area", "scatter"], fallback: "line", effect: d, description: "Visual chart render type" },
    "data-ashlar-chart-x": { type: "string", effect: d, description: "Field name mapping to X axis" },
    "data-ashlar-chart-y": { type: "string", effect: d, description: "Field name mapping to Y axis" },
    "data-ashlar-chart-padding": { type: "integer", fallback: 20, min: 0, effect: d, description: "Internal plot padding in pixels" },
    "data-ashlar-chart-zero": { type: "boolean", effect: d, description: "Forces Y axis scale to start at zero" }
  }, i = J(c);
  function o(r, u) {
    r && (r.textContent = u);
  }
  function s(r) {
    this.dom = r, X(this, r, i), this.source = r.getAttribute("data-ashlar-chart-source") || this.name, this.plot = r.querySelector("[data-ashlar-chart-plot]"), this.line = r.querySelector("[data-ashlar-chart-line]"), this.area = r.querySelector("[data-ashlar-chart-area]"), this.labels = r.querySelector("[data-ashlar-chart-labels]"), this.empty = r.querySelector("[data-ashlar-chart-empty]"), this.minimum = r.querySelector("[data-ashlar-chart-min]"), this.maximum = r.querySelector("[data-ashlar-chart-max]"), this.count = r.querySelector("[data-ashlar-chart-count]"), this._data = [], this.model = null, this.isLoaded = !1;
    const u = this;
    return this._onSetData = function(m) {
      const p = m.detail || {};
      u._data = Array.isArray(p.data) ? p.data : [], u.isLoaded = !0, u._setLoading(!1), u._render();
    }, this._onSetLoading = function(m) {
      u._setLoading(!!(m.detail && m.detail.loading));
    }, this._onRefresh = function() {
      u.requestData();
    }, r.addEventListener("ashlar-chart:set-data", this._onSetData), r.addEventListener("ashlar-chart:set-loading", this._onSetLoading), r.addEventListener("ashlar-chart:request-refresh", this._onRefresh), this.requestData(), this;
  }
  s.prototype._readOptions = function() {
    const r = this.dom.getAttribute("data-ashlar-chart-padding"), u = r === null ? NaN : Number(r), m = (this.dom.getAttribute("data-ashlar-chart-type") || "line").toLowerCase();
    return {
      xField: this.dom.getAttribute("data-ashlar-chart-x") || "label",
      yField: this.dom.getAttribute("data-ashlar-chart-y") || "value",
      includeZero: this.dom.getAttribute("data-ashlar-chart-zero") !== "false",
      padding: Number.isFinite(u) && u >= 0 ? u : 16,
      type: m === "area" || m === "polygon" ? "area" : "line",
      viewBox: this.plot && Ls(this.plot.getAttribute("viewBox")) || n
    };
  }, s.prototype._setLoading = function(r) {
    this.dom.classList.toggle("ashlar-chart--loading", r), this.dom.setAttribute("aria-busy", r ? "true" : "false");
  }, s.prototype._renderLabels = function(r) {
    if (!this.labels || (this.labels.replaceChildren(), r.count === 0)) return;
    const u = this.name + "-label", m = '[data-ashlar-template="' + u + '"]';
    if (!this.dom.querySelector(m) && !document.querySelector(m)) return;
    const p = rt(this.dom, u, "ashlar-chart");
    if (!p) return;
    const h = Z(this.dom);
    for (const f of r.points) {
      const v = p.cloneNode(!0);
      bn(v, {
        label: f.label,
        value: nt(f.value, h)
      }), this.labels.appendChild(v);
    }
  }, s.prototype._render = function() {
    const r = this._readOptions(), u = qs(this._data, r);
    this.model = u, this.line && (this.line.setAttribute("points", u.linePoints), this.line.toggleAttribute("hidden", u.count === 0)), this.area && (this.area.setAttribute("points", u.areaPoints), this.area.toggleAttribute("hidden", u.count === 0 || r.type !== "area"));
    const m = u.count === 0;
    this.dom.classList.toggle("ashlar-chart--empty", m), this.empty && this.empty.toggleAttribute("hidden", !m);
    const p = Z(this.dom);
    o(this.minimum, nt(u.min, p)), o(this.maximum, nt(u.max, p)), o(this.count, nt(u.count, p)), this._renderLabels(u), I(this.dom, "ashlar-chart:rendered", {
      chart: this.name,
      count: u.count,
      min: u.min,
      max: u.max
    });
  }, s.prototype.requestData = function() {
    this.source = this.dom.getAttribute("data-ashlar-chart-source") || this.name, I(this.dom, "ashlar-chart:request-data", {
      chart: this.name,
      source: this.source,
      sort: xs(this.dom.getAttribute("data-ashlar-chart-sort")),
      filters: {},
      search: ""
    });
  }, s.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-chart:set-data", this._onSetData), this.dom.removeEventListener("ashlar-chart:set-loading", this._onSetLoading), this.dom.removeEventListener("ashlar-chart:request-refresh", this._onRefresh), this._data = [], this.model = null, delete this.dom[e]);
  }, z(t, e, s, "ashlar-chart", {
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
  }, a = J(n);
  function d(c) {
    this.dom = c, X(this, c, a);
    const i = this;
    return this._onSetData = function(o) {
      o.detail && i._rebuild(o.detail.data || []);
    }, c.addEventListener("ashlar-options:set-data", this._onSetData), I(c, "ashlar-options:request-data", { options: this._storeName }), this;
  }
  d.prototype._rebuild = function(c) {
    const i = this.dom, o = this._valueField, s = this._labelField, r = i.getAttribute("data-ashlar-value") || i.value, u = i.querySelectorAll("option");
    for (let p = u.length - 1; p >= 0; p--)
      u[p].value !== "" && i.removeChild(u[p]);
    for (let p = 0; p < c.length; p++) {
      const h = c[p], f = document.createElement("option");
      f.value = String(h[o]), f.textContent = h[s] != null ? h[s] : "", i.appendChild(f);
    }
    const m = i.options;
    for (let p = 0; p < m.length; p++)
      if (m[p].value === String(r)) {
        i.value = String(r);
        break;
      }
  }, d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-options:set-data", this._onSetData), delete this.dom[e]);
  }, z(t, e, d, "ashlar-options", {
    attributes: n
  });
})();
function Is(t) {
  if (!t || typeof t != "string") return null;
  const e = t.indexOf(":");
  if (e === -1) return null;
  const n = t.slice(0, e).trim(), a = t.slice(e + 1).trim();
  if (!n) return null;
  const d = {};
  return d[n] = [a], d;
}
function Rs(t) {
  return t == null ? "" : String(t);
}
(function() {
  const t = "data-ashlar-stat", e = "ashlarStat";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-stat": { prop: "_storeName", type: "string", read: Q, fallback: "", description: "Store or entity name to count" },
    "data-ashlar-stat-filter": { prop: "_filterRaw", type: "string", read: Q, fallback: "", description: "JSON or key:value filter criteria for record counting" }
  }, a = J(n);
  function d(c) {
    return this.dom = c, X(this, c, a), this._onSetCount = function(i) {
      c.textContent = Rs(i.detail && i.detail.count), c.classList.remove("is-loading");
    }, c.addEventListener("ashlar-stat:set-count", this._onSetCount), I(c, "ashlar-stat:request-count", {
      stat: this._storeName,
      filters: Is(this._filterRaw)
    }), this;
  }
  d.prototype.destroy = function() {
    this.dom[e] && (this.dom.removeEventListener("ashlar-stat:set-count", this._onSetCount), delete this.dom[e]);
  }, z(t, e, d, "ashlar-stat", {
    attributes: n
  });
})();
(function() {
  const t = "ashlar-icon-sprite", e = "#ashlar-icon-", n = "#ashlar-icon-custom-", a = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
  let c = null;
  const i = (window.Ashlar && window.Ashlar.iconCdn || "https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline").replace(/\/$/, ""), o = (window.Ashlar && window.Ashlar.iconCustomCdn || "").replace(/\/$/, ""), s = "ashlar_icon:", r = "ashlar_icon:v", u = "1";
  function m() {
    try {
      if (localStorage.getItem(r) !== u) {
        for (let A = localStorage.length - 1; A >= 0; A--) {
          const S = localStorage.key(A);
          S && S.indexOf(s) === 0 && localStorage.removeItem(S);
        }
        localStorage.setItem(r, u);
      }
    } catch {
    }
  }
  m();
  function p() {
    return c || (c = document.getElementById(t), c || (c = document.createElementNS("http://www.w3.org/2000/svg", "svg"), c.id = t, c.setAttribute("hidden", ""), c.setAttribute("aria-hidden", "true"), c.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "defs")), document.body.insertBefore(c, document.body.firstChild))), c;
  }
  function h(A) {
    return A.indexOf(n) === 0 ? o + "/" + A.slice(n.length) + ".svg" : i + "/" + A.slice(e.length) + ".svg";
  }
  function f(A, S) {
    const C = S.match(/viewBox="([^"]+)"/), q = C ? C[1] : "0 0 24 24", y = S.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i), b = y ? y[1].trim() : "", E = S.match(/<svg([^>]*)>/i), w = E ? E[1] : "", _ = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    _.id = A, _.setAttribute("viewBox", q), ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"].forEach(function(T) {
      const L = w.match(new RegExp(T + '="([^"]*)"'));
      L && _.setAttribute(T, L[1]);
    }), _.innerHTML = b, p().querySelector("defs").appendChild(_);
  }
  function v(A) {
    if (a.has(A) || d.has(A)) return;
    if (A.indexOf(n) === 0 && !o) {
      j("[ashlar-icon] Custom icon requested but no iconCustomCdn configured:", A);
      return;
    }
    const S = A.slice(1);
    try {
      const q = localStorage.getItem(s + S);
      if (q) {
        f(S, q), a.add(A);
        return;
      }
    } catch {
    }
    d.add(A);
    const C = h(A);
    fetch(C).then(function(q) {
      if (!q.ok) throw new Error(q.status);
      return q.text();
    }).then(function(q) {
      f(S, q), a.add(A), d.delete(A);
      try {
        localStorage.setItem(s + S, q);
      } catch {
      }
    }).catch(function(q) {
      console.error("[ashlar-icon] Fetch failed for:", S, q), d.delete(A);
    });
  }
  function l(A) {
    const S = 'use[href^="' + e + '"], use[href^="' + n + '"]', C = A.querySelectorAll ? A.querySelectorAll(S) : [];
    if (A.matches && A.matches(S)) {
      const q = A.getAttribute("href");
      q && v(q);
    }
    Array.prototype.forEach.call(C, function(q) {
      const y = q.getAttribute("href");
      y && v(y);
    });
  }
  function g() {
    l(document), mt(function() {
      De({
        query: 'use[href^="#ashlar-icon-"]',
        onInit: function(A) {
          l(A);
        }
      }), $t(["href"], function(A) {
        if ((A.tagName ? A.tagName.toLowerCase() : "") === "use") {
          const C = A.getAttribute("href");
          C && (C.indexOf(e) === 0 || C.indexOf(n) === 0) && v(C);
        }
      });
    }, "ashlar-icon");
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", g) : g();
})();
const Ln = /* @__PURE__ */ new Set([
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
function Ds(t, e) {
  if (t === e) return 0;
  if (!t.length) return e.length;
  if (!e.length) return t.length;
  const n = [];
  for (let a = 0; a <= e.length; a++) n[a] = [a];
  for (let a = 0; a <= t.length; a++) n[0][a] = a;
  for (let a = 1; a <= e.length; a++)
    for (let d = 1; d <= t.length; d++)
      e.charAt(a - 1) === t.charAt(d - 1) ? n[a][d] = n[a - 1][d - 1] : n[a][d] = Math.min(
        n[a - 1][d - 1] + 1,
        n[a][d - 1] + 1,
        n[a - 1][d] + 1
      );
  return n[e.length][t.length];
}
function Os(t, e = Ln) {
  if (e.has(t)) return null;
  let n = null, a = 1 / 0;
  const d = Math.max(3, Math.floor(t.length * 0.4));
  for (const c of e) {
    if (Math.abs(t.length - c.length) > 3 || Math.abs(t.length - c.length) >= a) continue;
    const i = Ds(t, c);
    i < a && (a = i, n = c);
  }
  return a <= d ? n : null;
}
function ba(t) {
  return typeof CSS < "u" && CSS.escape ? CSS.escape(t) : t.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}
function Ms(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], d = [n, ...n.querySelectorAll("*")];
  for (let c = 0; c < d.length; c++) {
    const i = d[c];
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
          e.getElementById(r) || e.querySelector("#" + ba(r)) || a.push({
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
function Ns(t = document) {
  const e = t.ownerDocument || t, n = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!n) return [];
  const a = [], d = [n, ...n.querySelectorAll("*")];
  for (let c = 0; c < d.length; c++) {
    const i = d[c];
    if (i.attributes)
      for (let o = 0; o < i.attributes.length; o++) {
        const s = i.attributes[o];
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
          const m = ba(u), p = e.querySelector(`[data-ashlar-data-store="${m}"], [data-ashlar-store="${m}"]`), h = typeof window < "u" && window.Ashlar && window.Ashlar.ashlarDataStore && typeof window.Ashlar.ashlarDataStore.getStore == "function" && window.Ashlar.ashlarDataStore.getStore(u);
          !p && !h && a.push({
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
function Fs(t = document) {
  t.ownerDocument;
  const e = t.nodeType === 9 ? t.body || t.documentElement : t;
  if (!e) return [];
  const n = [], a = Array.from(e.querySelectorAll("[data-ashlar-data-store]"));
  e.hasAttribute && e.hasAttribute("data-ashlar-data-store") && a.unshift(e);
  const d = /* @__PURE__ */ new Map();
  for (let c = 0; c < a.length; c++) {
    const i = a[c], o = (i.getAttribute("data-ashlar-data-store") || "").trim();
    o && (d.has(o) || d.set(o, []), d.get(o).push(i));
  }
  for (const [c, i] of d.entries())
    i.length > 1 && n.push({
      type: "store-duplicate",
      storeName: c,
      elements: i,
      message: `[ashlar-debug] Duplicate store name: Multiple elements declare data-ashlar-data-store="${c}". Store names must be unique across the document.`
    });
  return n;
}
function Ps(t = typeof document < "u" ? document : null, e = Ln) {
  const n = t && (t.nodeType === 9 ? t.body || t.documentElement : t);
  if (!n) return [];
  const a = [], d = [n, ...n.querySelectorAll("*")];
  for (let c = 0; c < d.length; c++) {
    const i = d[c];
    if (i.attributes)
      for (let o = 0; o < i.attributes.length; o++) {
        const s = i.attributes[o];
        if (!s.name.startsWith("data-ashlar-") || e.has(s.name)) continue;
        const r = Os(s.name, e);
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
function un(t = typeof document < "u" ? document : null, e = {}) {
  if (!t)
    return { idIssues: [], storeIssues: [], uniquenessIssues: [], spellingIssues: [], total: 0 };
  const n = e.validAttributes || Ln, a = Ms(t), d = Ns(t), c = Fs(t), i = Ps(t, n), o = [
    ...a,
    ...d,
    ...c,
    ...i
  ];
  if (!e.silent)
    for (let s = 0; s < o.length; s++)
      console.warn(o[s].message);
  return {
    idIssues: a,
    storeIssues: d,
    uniquenessIssues: c,
    spellingIssues: i,
    total: o.length
  };
}
let $e = null;
function _e(t = typeof document < "u" ? document : null, e = 50, n = null) {
  if (!t || !xe()) return;
  clearTimeout($e);
  const a = () => {
    $e = setTimeout(() => {
      $e = null;
      const d = un(t);
      n && n(d);
    }, e);
  };
  if (Tr() > 0) return dt(a);
  a();
}
function Bs(t, e, n, a) {
  t === "event" ? (console.groupCollapsed("[ashlar-debug] event", e), console.log("target", n), console.log("detail", a), console.groupEnd()) : t === "attr" && (console.groupCollapsed("[ashlar-debug] attr", e), console.log("target", n), console.log("old → new", a.oldValue, "→", a.newValue), console.groupEnd());
}
let Rt = [];
function Us() {
  Rt = Array.from(document.body.querySelectorAll("[data-ashlar-debug]")), document.body.hasAttribute("data-ashlar-debug") && Rt.push(document.body);
}
function ya(t) {
  if (t === window || t === document)
    return Rt.indexOf(document.body) !== -1;
  for (let e = 0; e < Rt.length; e++)
    if (Rt[e].contains(t)) return !0;
  return !1;
}
function Hs(t, e, n, a) {
  ya(n) && Bs(t, e, n, a);
}
function hn() {
  Us(), Sa(Rt.length > 0 ? Hs : null, Rt.length > 0 ? ya : null);
}
function lr() {
  hn();
}
function zs() {
  typeof window > "u" || (window.Ashlar = window.Ashlar || {}, !window.Ashlar._debugGateBound && (window.Ashlar._debugGateBound = !0, mt(function() {
    hn(), $t(["data-ashlar-debug"], hn);
  }, "ashlar-debug")));
}
(function() {
  const t = "data-ashlar-debug", e = "ashlarDebug";
  if (typeof window < "u" && window.Ashlar && window.Ashlar[e] !== void 0) return;
  const n = {
    "data-ashlar-debug": { type: "marker", description: "Enables developer diagnostics overlay, live validation badges, and inspection logging" }
  };
  zs();
  function a(c) {
    return this.dom = c, _e(c), lr(), this;
  }
  a.prototype.verify = function(c, i) {
    return un(c || (this.dom ? this.dom.ownerDocument || this.dom : document), i);
  }, a.prototype.destroy = function() {
    delete this.dom[e], lr();
  };
  const d = z(t, e, a, "ashlar-debug", {
    attributes: n,
    onInit: (c) => _e(c),
    onSubtreeChange: (c) => _e(c)
  });
  d.verify = function(c, i) {
    return un(c || document, i);
  }, d.schedule = function(c, i, o) {
    return _e(c || document, i, o);
  };
})();
