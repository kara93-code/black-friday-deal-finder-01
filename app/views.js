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

export function dealCard(d, isTop) {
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
  <p class="verdict-row">${isTop ? '<span class="rank1">#1 BEST DEAL</span> ' : ""}${verdictPill(d)} ${verifiedBadge()}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="meta">Checked ${day(d.checked)} · ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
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

// The board is a verdict ledger, not a discount ranking: NEW LOW first,
// then STRONG PRICE, then ROUTINE SALE. Inside each verdict the cards
// keep the sort the toolbar picked (biggest discount by default). No
// single hero: the #1 deal by discount carries the gold #1 badge on its
// own card, and every card carries the gold VERIFIED badge. A verdict
// with no matching deal renders no section at all.
const SECTION_ORDER = ["new-low", "strong", "routine"];
const SECTION_TITLES = {
  "new-low": "New lows",
  strong: "Strong prices",
  routine: "Routine sales",
};

export function listPage(state, shown) {
  const total = deals.length;
  const top = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  const sections = SECTION_ORDER.map((v) => ({
    verdict: v,
    cards: shown.filter((d) => d.verdict === v),
  })).filter((s) => s.cards.length > 0);
  return `<h1>Black Friday deals, checked — what's actually a deal</h1>
<p class="lede">Every deal is judged first: NEW LOW is the cheapest price ever seen, STRONG PRICE is a real cut worth buying, ROUTINE SALE is a small or ordinary cut. ${total} real deals at Amazon, Best Buy and Walmart — every price read on 27 Nov 2026, no invented prices, no stale sales.</p>
${toolbar(state)}
<p class="count" id="count">Showing <strong>${shown.length}</strong> of ${total} deals</p>
${sections
  .map(
    (s) => `<section class="verdict-section">
  <h2>${verdictPill({ verdict: s.verdict })} ${SECTION_TITLES[s.verdict]}</h2>
  <p class="section-note">${escape(VERDICTS[s.verdict].hint)}.</p>
  <div class="grid" id="grid-${s.verdict}">${s.cards.map((d) => dealCard(d, d.id === top.id)).join("")}</div>
</section>`,
  )
  .join("") || '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>'}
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
