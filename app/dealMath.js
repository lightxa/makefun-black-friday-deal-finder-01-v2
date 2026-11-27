// dealMath.js — the ledger's arithmetic. Every figure the page shows comes
// from here, so a card can never claim a discount its two prices do not
// support.

export function discountOf(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savingOf(deal) {
  return deal.usual - deal.sale;
}

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function moneyExact(amount) {
  return "$" + amount.toFixed(2);
}

// Verdict labels and the plain-English meaning behind each one.
export const VERDICTS = {
  "new-low": { label: "ALL-TIME LOW", blurb: "Lowest price the trackers have ever recorded." },
  strong: { label: "STRONG PRICE", blurb: "A deep cut on a real list price." },
  fair: { label: "FAIR · ROUTINE SALE", blurb: "A normal holiday price, not a steal." },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.fair;
}

// Totals for the masthead: deal count, store count, summed savings,
// biggest single dollar cut and biggest percentage cut.
export function ledgerTotals(deals) {
  const stores = new Set(deals.map((d) => d.store));
  let saved = 0;
  let biggestSave = null;
  let biggestPct = null;
  for (const d of deals) {
    saved += savingOf(d);
    if (!biggestSave || savingOf(d) > savingOf(biggestSave)) biggestSave = d;
    if (!biggestPct || discountOf(d) > discountOf(biggestPct)) biggestPct = d;
  }
  return {
    deals: deals.length,
    stores: stores.size,
    saved,
    biggestSave,
    biggestPct,
  };
}

// The other seat for a product sold at two stores, if the ledger holds one.
export function otherSeat(deals, deal) {
  if (!deal.group) return null;
  return deals.find((d) => d.group === deal.group && d.id !== deal.id) ?? null;
}
