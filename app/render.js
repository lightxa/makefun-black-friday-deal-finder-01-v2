// render.js — turns the ledger's deals into cards, and answers the
// controls: search text, category, store, minimum discount, verdict, sort.

import { DEALS, CHECKED_DAY } from "./deals.js";
import { discountOf, savingOf, money, moneyExact, verdictOf, ledgerTotals, otherSeat } from "./dealMath.js";

export const CATEGORIES = [...new Set(DEALS.map((d) => d.category))].sort();
export const STORES = [...new Set(DEALS.map((d) => d.store))].sort();

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function compareLine(deal) {
  const other = otherSeat(DEALS, deal);
  if (!other) return "";
  const diff = other.sale - deal.sale;
  const cheaper =
    diff > 0
      ? `This seat is ${moneyExact(Math.abs(diff))} cheaper than ${esc(other.store)}.`
      : diff < 0
        ? `${esc(other.store)} has the same model for ${money(other.sale)} — ${moneyExact(Math.abs(diff))} less.`
        : `Same price at ${esc(other.store)}.`;
  return `<p class="compare">Same product, two stores: also at <a href="${esc(other.url)}" target="_blank" rel="noopener">${esc(other.store)} for ${money(other.sale)}</a>. ${cheaper}</p>`;
}

function cardHtml(deal) {
  const v = verdictOf(deal);
  const pct = discountOf(deal);
  return `<article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="chip">${esc(deal.category)}</span>
      <span class="chip store">${esc(deal.store)}</span>
      <span class="verdict verdict-${esc(deal.verdict)}">${esc(v.label)}</span>
    </div>
    <h2>${esc(deal.product)}</h2>
    <p class="detail">${esc(deal.detail)}</p>
    <p class="prices"><span class="sale">${money(deal.sale)}</span>
      <span class="usual"><s>${money(deal.usual)}</s></span>
      <span class="save">save ${money(savingOf(deal))} · ${pct}% off</span></p>
    <p class="evidence"><strong>Is it really a deal?</strong> ${esc(deal.evidence)}</p>
    ${compareLine(deal)}
    <p class="meta">Checked ${esc(CHECKED_DAY)} · Source: ${esc(deal.source)}</p>
    <p class="buy"><a href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a></p>
  </article>`;
}

export function applyFilters(state) {
  const q = state.search.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (state.verdict !== "all" && d.verdict !== state.verdict) return false;
    if (state.minDiscount !== "any" && discountOf(d) < Number(state.minDiscount)) return false;
    if (q) {
      const hay = `${d.product} ${d.detail} ${d.category} ${d.store}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const sorts = {
    savings: (a, b) => savingOf(b) - savingOf(a),
    discount: (a, b) => discountOf(b) - discountOf(a),
    priceAsc: (a, b) => a.sale - b.sale,
    priceDesc: (a, b) => b.sale - a.sale,
  };
  list = [...list].sort(sorts[state.sort] ?? sorts.savings);
  return list;
}

export function renderStats() {
  const t = ledgerTotals(DEALS);
  document.getElementById("stat-deals").textContent = String(t.deals);
  document.getElementById("stat-stores").textContent = String(t.stores);
  document.getElementById("stat-saved").textContent = moneyExact(t.saved);
  document.getElementById("stat-biggest").textContent =
    `${money(t.biggestSave ? savingOf(t.biggestSave) : 0)} · ${t.biggestPct ? discountOf(t.biggestPct) : 0}%`;
  document.getElementById("checked-day").textContent = CHECKED_DAY;
}

export function renderGrid(state) {
  const list = applyFilters(state);
  const grid = document.getElementById("grid");
  grid.innerHTML = list.length
    ? list.map(cardHtml).join("\n")
    : `<p class="empty">No deals match those filters. Loosen one and try again.</p>`;
  const count = document.getElementById("result-count");
  count.textContent =
    list.length === DEALS.length
      ? `${list.length} deals, sorted by ${state.sort === "savings" ? "biggest saving" : state.sort === "discount" ? "biggest discount" : state.sort === "priceAsc" ? "lowest price" : "highest price"}`
      : `${list.length} of ${DEALS.length} deals match`;
}

export function fillSelects() {
  const cat = document.getElementById("filter-category");
  for (const c of CATEGORIES) {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    cat.append(o);
  }
  const store = document.getElementById("filter-store");
  for (const s of STORES) {
    const o = document.createElement("option");
    o.value = s;
    o.textContent = s;
    store.append(o);
  }
}
