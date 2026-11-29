/* @ds-bundle: {"format":4,"namespace":"HelloComptable","components":[{"name":"Button"},{"name":"Tag"},{"name":"Card"},{"name":"Field"},{"name":"Stat"},{"name":"LedgerTable"},{"name":"Headline"}]} */
(function () {
  var R = window.React, h = R.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(" "); }

  /* Montant au format français : 18 420,35 € (espace fine insécable, vrai signe moins). */
  function formatAmount(value, opts) {
    opts = opts || {};
    if (value === null || value === undefined || value === "") return "";
    var n = Number(value);
    var s = Math.abs(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\s/g, " ");
    var sign = n < 0 ? "−" : (opts.signed && n > 0 ? "+" : "");
    return sign + s + (opts.currency === false ? "" : " €");
  }

  function Button(p) {
    var variant = p.variant || "secondary", size = p.size || "md";
    var rest = Object.assign({}, p);
    ["variant", "size", "kbd", "className", "children", "corners"].forEach(function (k) { delete rest[k]; });
    var btn = h("button", Object.assign({ type: "button" }, rest, {
      className: cx("hc-btn", "hc-btn-" + variant, size === "sm" && "hc-btn-sm", p.className)
    }), p.children, p.kbd ? h("span", { className: "hc-btn-kbd" }, p.kbd) : null);
    if (p.corners === false || variant === "ghost") return btn;
    return h("span", { className: "hc-btn-wrap hc-corners hc-corners-hover" }, btn);
  }

  function Tag(p) {
    var tone = p.tone || "neutral";
    return h("span", { className: cx("hc-tag", "hc-tag-" + tone, p.className) },
      p.dot ? h("span", { className: "hc-tag-dot", "aria-hidden": "true" }) : null, p.children);
  }

  function Card(p) {
    return h("section", { className: cx("hc-card", p.featured && "hc-corners", p.className) },
      p.eyebrow ? h("div", { className: "hc-card-eyebrow" }, p.eyebrow) : null,
      p.title ? h("h3", { className: "hc-card-title" }, p.title) : null,
      p.children ? h("div", { className: "hc-card-body" }, p.children) : null,
      p.footer ? h("div", { className: "hc-card-footer" }, p.footer) : null);
  }

  var fieldSeq = 0;
  function Field(p) {
    var idRef = R.useRef(null);
    if (!idRef.current) idRef.current = p.id || "hc-field-" + (++fieldSeq);
    var id = idRef.current, hintId = id + "-hint";
    var rest = Object.assign({}, p);
    ["label", "hint", "error", "figure", "className", "id"].forEach(function (k) { delete rest[k]; });
    var msg = p.error || p.hint;
    return h("div", { className: cx("hc-field", p.error && "hc-field-error", p.className) },
      h("label", { className: "hc-field-label", htmlFor: id }, p.label),
      h("input", Object.assign({ id: id, className: cx("hc-input", p.figure && "hc-input-figure"), "aria-invalid": p.error ? "true" : undefined, "aria-describedby": msg ? hintId : undefined }, rest)),
      msg ? h("div", { className: "hc-field-hint", id: hintId }, msg) : null);
  }

  function Stat(p) {
    var value = typeof p.value === "number" ? formatAmount(p.value, { currency: p.currency }) : p.value;
    var d = p.delta, deltaNode = null;
    if (d !== undefined && d !== null) {
      var tone = p.deltaTone || (typeof d === "number" ? (d >= 0 ? "positive" : "negative") : "neutral");
      var dv = typeof d === "number" ? formatAmount(d, { signed: true, currency: p.currency }) : d;
      deltaNode = h("div", { className: cx("hc-stat-delta", "hc-delta-" + tone) }, h("b", null, dv), p.deltaLabel ? " " + p.deltaLabel : null);
    }
    return h("div", { className: cx("hc-stat", p.className) },
      h("div", { className: "hc-stat-label" }, p.label),
      h("div", { className: "hc-stat-value" }, value),
      deltaNode);
  }

  function LedgerTable(p) {
    var rows = p.rows || [];
    var td = 0, tc = 0;
    rows.forEach(function (r) { td += Number(r.debit || 0); tc += Number(r.credit || 0); });
    var gap = Math.round((td - tc) * 100) / 100;
    return h("div", { className: "hc-ledger-wrap" },
      h("table", { className: "hc-ledger" },
        p.caption ? h("caption", { style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" } }, p.caption) : null,
        h("thead", null, h("tr", null,
          h("th", null, "Date"), h("th", null, "Compte"), h("th", null, "Libellé"),
          h("th", { className: "hc-c-num" }, "Débit"), h("th", { className: "hc-c-num" }, "Crédit"))),
        h("tbody", null, rows.map(function (r, i) {
          return h("tr", { key: i },
            h("td", { className: "hc-c-date" }, r.date),
            h("td", { className: "hc-c-acc" }, r.account),
            h("td", null, r.label),
            h("td", { className: "hc-c-num" }, r.debit ? formatAmount(r.debit, { currency: false }) : ""),
            h("td", { className: "hc-c-num" }, r.credit ? formatAmount(r.credit, { currency: false }) : ""));
        })),
        h("tfoot", null, h("tr", null,
          h("td", { colSpan: 3 }, h("span", { className: "hc-ledger-status" },
            gap === 0 ? h(Tag, { tone: "positive", dot: true }, "Équilibrée") : h(Tag, { tone: "negative", dot: true }, "Écart " + formatAmount(gap)))),
          h("td", { className: "hc-c-num" }, formatAmount(td, { currency: false })),
          h("td", { className: "hc-c-num" }, formatAmount(tc, { currency: false }))))));
  }

  /* Headline : titre display ; entourer le mot clé de { } pour le surligner. */
  function Headline(p) {
    var text = String(p.children || ""), parts = [], re = /\{([^}]+)\}/g, last = 0, m, k = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push(text.slice(last, m.index));
      parts.push(h("span", { key: k++, className: "hc-mark" }, m[1]));
      last = re.lastIndex;
    }
    if (last < text.length) parts.push(text.slice(last));
    var Tagn = p.as || "h1";
    return h("div", { className: p.className },
      h(Tagn, { className: cx("hc-headline", p.size === "xl" && "hc-headline-xl") }, parts),
      p.sub ? h("p", { className: "hc-headline-sub" }, p.sub) : null);
  }

  var api = { Button: Button, Tag: Tag, Card: Card, Field: Field, Stat: Stat, LedgerTable: LedgerTable, Headline: Headline, formatAmount: formatAmount };
  window.HelloComptable = Object.assign(window.HelloComptable || {}, api);
})();
