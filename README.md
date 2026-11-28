# DealVerdict — Black Friday deals, checked & graded

![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)
![rank](https://make.fun/badge/black-friday-deal-finder-01/Dimaa099/black-friday-deal-finder-01/rank.svg)
![reward](https://make.fun/badge/black-friday-deal-finder-01/Dimaa099/black-friday-deal-finder-01/reward.svg)

Entry for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).

A static deal finder with **40 real Black Friday deals checked on 28 Nov 2026** across Amazon, Best Buy, Walmart, Target, Kohl's and more. Every deal shows its product, store, a link to the product at that store, the sale price, the usual price, and when the price was checked — and a **verdict** that says whether the deal is really a deal:

- **REAL DEAL** — 55%+ off, at or near the lowest price reported
- **STRONG DEAL** — 40–54% off
- **FAIR DEAL** — 25–39% off
- **THIN DEAL — CHECK TWICE** — under 25% off; the crossed-out price does the marketing

Search and filters by category, store and discount all work, with sorting by discount, saving and price. Each deal has its own page (`#/deal/<id>`) with a price bar comparing sale vs usual price, the verdict explained, and the source the price was read in.

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

Or open `app/index.html` in a browser. The site is plain static files under `app/` — no build step, no network requests; the deals live in `app/data.js`.

## Hand-in program

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` via the vendored `vendor/makefun-frontend.ts`.

## Screenshots

Four real renders of the site's own code are in `screenshots/` (see `shots.json`): the board on desktop, a deal page, the board at phone size (390×844), and the deepest-cut deal page.

## License

MIT — see `LICENSE`.
