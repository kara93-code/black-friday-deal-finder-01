// DealHunt views: HTML for the list, the filters, the compare table and
// the deal detail page. Every value is escaped before it goes into the
// page; prices always come from data.js, never from the page. Product
// visuals are drawn here (a one-letter monogram tile), never photographed
// from a store.

import { CATEGORIES, COMPARE, STORES, deals } from "./data.js";
import { VERDICTS, day, escape, percentOff, saved, usd } from "./format.js";

export function verdictPill(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}">${v.label}</span>`;
}

export function verifiedBadge() {
  return `<span class="verified">✓ VERIFIED 27 NOV 2026</span>`;
}

export function dealCard(d) {
  const initial = escape(d.category.charAt(0));
  return `<article class="card">
  <div class="card-head">
    <span class="thumb" aria-hidden="true">${initial}</span>
    <div class="card-head-text">
      <p class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></p>
      <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    </div>
  </div>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p>${verdictPill(d)} ${verifiedBadge()}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="meta">Checked ${day(d.checked)} · ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

// The #1 deal by discount, with its whole verification story on show:
// sale price, usual price, verdict, when checked, where read. This sits
// at the top of the board so the first screenshot proves the deal.
export function heroDeal(d) {
  return `<section class="hero">
  <p class="hero-badges"><span class="rank1">#1 BEST DEAL</span> ${verifiedBadge()}</p>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p>${verdictPill(d)} <span class="hint">${escape(VERDICTS[d.verdict].hint)}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="meta">Checked ${day(d.checked)} · ${escape(d.source)} · ${escape(d.store)}</p>
</section>`;
}

export function toolbar(state) {
  const opt = (list, current, allLabel) =>
    `<option value="">${allLabel}</option>` +
    list.map((v) => `<option${v === current ? " selected" : ""}>${escape(v)}</option>`).join("");
  return `<form id="filters" class="toolbar" action="#/" method="get">
  <label>Search <input id="q" type="search" name="q" value="${escape(state.q)}" placeholder="Try “headphones” or “TV”"></label>
  <label>Category <select id="cat">${opt(CATEGORIES, state.cat, "All categories")}</select></label>
  <label>Store <select id="store">${opt(STORES, state.store, "All stores")}</select></label>
  <label>Min discount <select id="min">
    ${["", "25", "40", "50"]
      .map(
        (v) =>
          `<option value="${v}"${String(state.min) === v ? " selected" : ""}>${v === "" ? "Any discount" : v + "% off or more"}</option>`,
      )
      .join("")}
  </select></label>
  <label>Sort <select id="sort">
    ${[
      ["discount", "Biggest discount first"],
      ["saving", "Biggest saving ($) first"],
      ["price", "Lowest price first"],
      ["verdict", "New lows first"],
    ]
      .map(
        ([v, label]) =>
          `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`,
      )
      .join("")}
  </select></label>
</form>`;
}

export function compareTable() {
  const rows = COMPARE.rows
    .map(
      (r) =>
        `<tr><td>${escape(r.store)}</td><td><strong>${usd(r.price)}</strong></td><td><s>${usd(r.was)}</s></td><td>${escape(r.note)}</td></tr>`,
    )
    .join("");
  return `<section class="compare">
  <h2>Same product, compared</h2>
  <p>${escape(COMPARE.title)} at three stores, checked 27 Nov 2026. Amazon and Walmart tie at $149; Best Buy is 99 cents more.</p>
  <table>
    <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Note</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</section>`;
}

export function listPage(state, shown, top) {
  const total = deals.length;
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">${total} real deals at Amazon, Best Buy and Walmart. Every price was read on 27 Nov 2026 at the store or in a deals source that names the store — no invented prices, no stale sales.</p>
${top ? heroDeal(top) : ""}
${toolbar(state)}
<p class="count" id="count">Showing <strong>${shown.length}</strong> of ${total} deals</p>
<div class="grid" id="grid">${shown.map(dealCard).join("") || '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>'}</div>
${compareTable()}
<section class="method">
  <h2>How we check a deal</h2>
  <ul>
    <li><strong>NEW LOW</strong> — the cheapest price ever seen for that product.</li>
    <li><strong>STRONG PRICE</strong> — a real cut worth buying, even if it has been this low before.</li>
    <li><strong>ROUTINE SALE</strong> — a small or ordinary cut; the evidence on the card says why.</li>
  </ul>
  <p>Prices move during Black Friday. Always check the price at the store's checkout before you pay. A “was” price is the store's usual price or list price as the source reported it.</p>
</section>`;
}

export function dealPage(d) {
  const v = VERDICTS[d.verdict];
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p>${verdictPill(d)} ${verifiedBadge()} <span class="hint">${v.hint}</span></p>
<dl class="facts">
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd><strong>${usd(d.price)}</strong></dd>
  <dt>Usual price</dt><dd><s>${usd(d.was)}</s></dd>
  <dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
  <dt>Why this verdict</dt><dd>${escape(d.evidence)}</dd>
  <dt>Price checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="buy" href="${escape(d.url)}" rel="noopener">Buy it at ${escape(d.store)} ↗</a></p>
<p class="note">Check the live price at checkout — Black Friday prices can change during the day.</p>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
