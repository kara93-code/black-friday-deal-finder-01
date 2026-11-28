# DealHunt — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kara93-code/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kara93-code/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

An original Black Friday deal finder: 24 real deals at Amazon, Best Buy
and Walmart, each price read on 27 Nov 2026 at the store or in a deals
source naming the store, with an honest verdict on whether it is really
a deal. Built for the make.fun bounty “Build the best real Black Friday
deal finder” (black-friday-deal-finder-01).

## How to run

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: the site is static files under `app/`
(`index.html`, `style.css`, `main.js`, `views.js`, `format.js`, `data.js`).

## What it does

- 24 deals across 12 categories (Audio, Laptops, TVs, Gaming, Wearables,
  Smart home, Kitchen, Home, Toys, Tablets, E-readers, Storage) and 3 stores.
- The board is a verdict ledger, not a discount ranking: NEW LOW first
  (the cheapest price ever seen), then STRONG PRICE, then ROUTINE
  SALE. Inside each verdict the cards sort by biggest discount,
  biggest saving in dollars, or lowest price — the sort state lives
  in the hash, so a filtered view has its own address (for example
  `#/?q=headphones&min=40`).
- Every deal card shows the product, store, sale price, usual price,
  discount, an honest verdict (NEW LOW / STRONG PRICE /
  ROUTINE SALE) with its evidence, when the price was checked, its
  source, and a link to the product at its store.
- No single hero: the #1 deal by discount (Shark PowerDetect, 60% off)
  carries the gold #1 BEST DEAL badge on its own card in the STRONG
  PRICE section, and every card carries a gold VERIFIED badge. Gold
  appears nowhere else.
- One accent only: electric orange. Product visuals are drawn on the
  page (a one-letter monogram tile per category), never photographed
  from a store.
- “Same product, compared”: Apple AirPods Pro 3 at Amazon ($149),
  Walmart ($149) and Best Buy ($149.99), checked 27 Nov 2026.
- A detail page per deal (`#/deal/<id>`) with the full facts.
- Phone layout: filters stack and cards go one column under 640px.

## Example output

Open the board: the NEW LOW section leads with the AirPods Pro 3 at
$149 (was $249, 40% off) and the Bose QuietComfort (2nd Gen) at $199
(was $359, 45% off). The Shark PowerDetect vacuum (60% off, $199.99,
was $499.99, Best Buy) carries the gold #1 BEST DEAL badge as the
first card of the STRONG PRICE section. Search “headphones” with a 40%
minimum discount and 3 deals remain: the Bose QuietComfort (2nd Gen)
under NEW LOW, then the Sony WH-1000XM5 at $169.99 (was $398) and the
JLab JBuds Lux ANC at $48.99 (was $99.99) under STRONG PRICE. Open
`#/deal/airpods-pro-3` and the detail page reads: $149, usually $249,
40% off, NEW LOW — lowest price ever, $20 under the previous low of
$169 — checked 27 Nov 2026, read in 9to5Toys, MacRumors and CNN
Underscored.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# out/ holds app/, screenshots/ and dossier.json
```

Screenshots (4 JPEGs, each under 256 KiB): `1-deals.jpg` is the cover
(1280×800 board, verdict sections with NEW LOW first), `2-filtered.jpg` is the
same board searched for “headphones” with a 40% minimum discount,
`3-deal.jpg` is the AirPods Pro 3 detail page, and `4-phone.jpg` is a
390×844 phone view of the board.
