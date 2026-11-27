// main.js — boots The Friday Ledger: fills the filter lists, renders the
// masthead totals and the grid, and re-renders on every control change.

import { renderStats, renderGrid, fillSelects } from "./render.js";

const state = {
  search: "",
  category: "all",
  store: "all",
  verdict: "all",
  minDiscount: "any",
  sort: "savings",
};

function readState() {
  state.search = document.getElementById("search").value;
  state.category = document.getElementById("filter-category").value;
  state.store = document.getElementById("filter-store").value;
  state.verdict = document.getElementById("filter-verdict").value;
  state.minDiscount = document.getElementById("filter-discount").value;
  state.sort = document.getElementById("sort").value;
  return state;
}

function rerender() {
  renderGrid(readState());
}

for (const id of ["search", "filter-category", "filter-store", "filter-verdict", "filter-discount", "sort"]) {
  document.getElementById(id).addEventListener("input", rerender);
  document.getElementById(id).addEventListener("change", rerender);
}

fillSelects();
renderStats();
renderGrid(state);
