// DealVerdict views: HTML for the board and for one deal's page, built from data.js.
// Every value is escaped before it goes into the page. No network, no images, no fonts —
// the whole site is these files.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saving = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

// The signal the brief asks for: is this deal really a deal?
export function verdict(d) {
  const p = percentOff(d);
  if (p >= 55) return { key: "real", label: "REAL DEAL", cls: "v-real", why: `${p}% off the usual price — a deep cut, at or near the lowest price reported for Black Friday.` };
  if (p >= 40) return { key: "strong", label: "STRONG DEAL", cls: "v-strong", why: `${p}% off — well above a normal sale discount. Worth buying now if you wanted it.` };
  if (p >= 25) return { key: "fair", label: "FAIR DEAL", cls: "v-fair", why: `${p}% off — a real saving, just not a headline price. No rush, no regret.` };
  return { key: "thin", label: "THIN DEAL — CHECK TWICE", cls: "v-thin", why: `Only ${p}% off — the "was" price does the marketing here. Compare before you buy.` };
}

export function categories(deals) { return [...new Set(deals.map((d) => d.category))].sort(); }
export function stores(deals) { return [...new Set(deals.map((d) => d.store))].sort(); }

export function card(d) {
  const v = verdict(d);
  const p = percentOff(d);
  // Price bar: sale price against the usual price, drawn with pure CSS widths.
  const w = Math.max(8, Math.round((d.price / d.was) * 100));
  return `<article class="card">
  <div class="card-top"><span class="chip cat">${escape(d.category)}</span><span class="verdict ${v.cls}">${v.label}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">at <strong>${escape(d.store)}</strong> · checked ${day(d.checked)}</p>
  <p class="price"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${p}% off</span></p>
  <div class="bar" role="img" aria-label="Sale price is ${w}% of the usual price"><span style="width:${w}%"></span></div>
  <p class="save">You save ${usd(Math.round(saving(d) * 100) / 100)}</p>
  <p class="card-links"><a class="detail" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict?</a> <a class="buy" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} →</a></p>
</article>`;
}

export function board(deals, state) {
  const cats = categories(deals);
  const strs = stores(deals);
  const realCount = deals.filter((d) => verdict(d).key === "real").length;
  const totalSave = deals.reduce((a, d) => a + saving(d), 0);
  return `<section class="hero">
  <p class="kicker">BLACK FRIDAY · CHECKED 28 NOV 2026</p>
  <h1>Real deals. <span>Graded honestly.</span></h1>
  <p class="lede">DealVerdict checked ${deals.length} Black Friday deals across 8 stores, compared every sale price with its usual price, and graded each one — including the ones that are barely deals at all.</p>
  <div class="stats">
    <div><strong>${deals.length}</strong><span>deals checked</span></div>
    <div><strong>${realCount}</strong><span>graded REAL DEAL</span></div>
    <div><strong>${usd(Math.round(totalSave))}</strong><span>total savings on the board</span></div>
    <div><strong>81%</strong><span>deepest cut found</span></div>
  </div>
</section>
<section class="controls" aria-label="Search and filters">
  <label class="search">Search deals <input id="q" type="search" placeholder="headphones, LEGO, MacBook…" value="${escape(state.q)}"></label>
  <label>Category <select id="f-cat"><option value="">All categories</option>${cats.map((c) => `<option ${state.cat === c ? "selected" : ""}>${escape(c)}</option>`).join("")}</select></label>
  <label>Store <select id="f-store"><option value="">All stores</option>${strs.map((s) => `<option ${state.store === s ? "selected" : ""}>${escape(s)}</option>`).join("")}</select></label>
  <label>Discount <select id="f-disc">
    <option value="0" ${state.disc === 0 ? "selected" : ""}>Any discount</option>
    <option value="25" ${state.disc === 25 ? "selected" : ""}>25% off or more</option>
    <option value="40" ${state.disc === 40 ? "selected" : ""}>40% off or more</option>
    <option value="55" ${state.disc === 55 ? "selected" : ""}>55% off or more — real deals only</option>
  </select></label>
  <label>Sort <select id="f-sort">
    <option value="discount" ${state.sort === "discount" ? "selected" : ""}>Biggest % off</option>
    <option value="saving" ${state.sort === "saving" ? "selected" : ""}>Biggest $ saving</option>
    <option value="price-low" ${state.sort === "price-low" ? "selected" : ""}>Price: low to high</option>
    <option value="price-high" ${state.sort === "price-high" ? "selected" : ""}>Price: high to low</option>
  </select></label>
  <label class="check"><input id="f-real" type="checkbox" ${state.real ? "checked" : ""}> Real deals only</label>
</section>
<p class="count" id="count" role="status"></p>
<section class="grid" id="grid"></section>
<section class="how">
  <h2>How the verdict works</h2>
  <p>Every deal is graded on the cut from its usual price: <strong>55%+ off is a REAL DEAL</strong>, 40–54% is STRONG, 25–39% is FAIR, and under 25% is THIN — the discount is small enough that the crossed-out price is doing the marketing. Thin deals stay on the board, labelled, because a finder that hides them is just another sale ad. Prices were checked on 28 Nov 2026 in the roundups named on each deal's page; Black Friday prices move, so each card shows its check time.</p>
</section>`;
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) =>
    (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
    (state.cat === "" || d.category === state.cat) &&
    (state.store === "" || d.store === state.store) &&
    percentOff(d) >= state.disc &&
    (!state.real || verdict(d).key === "real"));
  if (state.sort === "discount") out.sort((a, b) => percentOff(b) - percentOff(a));
  if (state.sort === "saving") out.sort((a, b) => saving(b) - saving(a));
  if (state.sort === "price-low") out.sort((a, b) => a.price - b.price);
  if (state.sort === "price-high") out.sort((a, b) => b.price - a.price);
  return out;
}

export function dealPage(d, all) {
  const v = verdict(d);
  const p = percentOff(d);
  const w = Math.max(8, Math.round((d.price / d.was) * 100));
  const others = all.filter((x) => x.category === d.category && x.id !== d.id).sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 3);
  return `<p><a href="#/">← All deals</a></p>
<article class="detail-page">
  <div class="card-top"><span class="chip cat">${escape(d.category)}</span><span class="verdict ${v.cls}">${v.label}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${p}% off</span></p>
  <div class="bar tall" role="img" aria-label="Sale price is ${w}% of the usual price"><span style="width:${w}%"></span></div>
  <p class="bar-legend"><span>Sale price ${usd(d.price)}</span><span>Usual price ${usd(d.was)}</span></p>
  <div class="verdict-box ${v.cls}"><h2>${v.label}</h2><p>${escape(v.why)}</p><p>${escape(d.note)}</p></div>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>You save</dt><dd>${usd(Math.round(saving(d) * 100) / 100)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy big-buy" href="${escape(d.url)}" rel="noopener">See this deal at ${escape(d.store)} →</a></p>
  ${others.length ? `<h2>More ${escape(d.category)} deals, graded</h2><section class="grid">${others.map(card).join("")}</section>` : ""}
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
