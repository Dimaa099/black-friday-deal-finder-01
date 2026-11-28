// DealVerdict main: hash routing, live search and filters.
//   #/            the board, with search + category / store / discount filters and sorting
//   #/deal/<id>   one deal, with its verdict explained
// The deals live in data.js, so the site makes no network request to render.
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, board, card, dealPage, missing } from "./views.js";

const app = document.getElementById("app");
const state = { q: "", cat: "", store: "", disc: 0, sort: "discount", real: false };

function paintGrid() {
  const shown = applyFilters(deals, state);
  const grid = app.querySelector("#grid");
  const count = app.querySelector("#count");
  if (!grid) return;
  grid.innerHTML = shown.length ? shown.map(card).join("") : `<p class="empty">No deal matches those filters. Loosen the discount filter or clear the search — the board holds ${deals.length} deals.</p>`;
  count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealVerdict`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    document.title = "DealVerdict — Black Friday deals, checked & graded";
    app.innerHTML = board(deals, state);
    const bind = (sel, key, parse = (v) => v) => {
      const el = app.querySelector(sel);
      el.addEventListener("input", () => { state[key] = parse(el.type === "checkbox" ? el.checked : el.value); paintGrid(); });
      el.addEventListener("change", () => { state[key] = parse(el.type === "checkbox" ? el.checked : el.value); paintGrid(); });
    };
    bind("#q", "q");
    bind("#f-cat", "cat");
    bind("#f-store", "store");
    bind("#f-disc", "disc", (v) => Number(v));
    bind("#f-sort", "sort");
    bind("#f-real", "real");
    paintGrid();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
