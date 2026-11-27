// DealHunt app: filter, sort and route the deal board. The deals live in
// data.js; this file only decides which ones show, in what order, and on
// which page. No network requests: everything is already in the page.
//
//   #/                         the board (filters live in the hash query)
//   #/?q=headphones&store=...  the board, pre-filtered
//   #/deal/<id>                one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { percentOff } from "./format.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function readState() {
  const hash = location.hash || "#/";
  const [, query = ""] = hash.split("?");
  const params = new URLSearchParams(query);
  return {
    q: params.get("q") || "",
    cat: params.get("cat") || "",
    store: params.get("store") || "",
    min: params.get("min") || "",
    sort: params.get("sort") || "discount",
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const min = Number(state.min) || 0;
  const shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (percentOff(d) < min) return false;
    return true;
  });
  const rank = { "new-low": 0, strong: 1, routine: 2 };
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => rank[a.verdict] - rank[b.verdict] || percentOff(b) - percentOff(a),
  };
  return shown.sort(by[state.sort] || by.discount);
}

// The #1 deal on the board is the biggest discount overall: it fronts
// the board as the hero, with its verification on show.
function topDeal() {
  return [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.min) params.set("min", state.min);
  if (state.sort && state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", `#/${query ? "?" + query : ""}`);
}

function bindToolbar(state) {
  const form = document.getElementById("filters");
  if (!form) return;
  const read = () => ({
    q: document.getElementById("q").value,
    cat: document.getElementById("cat").value,
    store: document.getElementById("store").value,
    min: document.getElementById("min").value,
    sort: document.getElementById("sort").value,
  });
  form.addEventListener("input", () => {
    const next = read();
    writeHash(next);
    renderBoard(next, false);
  });
  form.addEventListener("submit", (event) => event.preventDefault());
}

function renderBoard(state, bind) {
  const shown = applyFilters(state);
  app.innerHTML = listPage(state, shown, topDeal());
  const count = document.getElementById("count");
  if (count) count.innerHTML = `Showing <strong>${shown.length}</strong> of ${deals.length} deals`;
  if (bind) bindToolbar(state);
  const q = document.getElementById("q");
  if (q && document.activeElement !== q) q.value = state.q;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealHunt`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "DealHunt — Black Friday Deal Finder";
    renderBoard(readState(), true);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
