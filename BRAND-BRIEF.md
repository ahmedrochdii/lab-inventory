# Brand page

A second catalogue for purchased brand batches: the same stock that is already in the tracker, but organised by the brand he bought it under, with several box photos per batch, a Take that dispenses by brand, and its own log.

Rules that stand: front end only in **app/index.html**, English UI, the existing look, no change to the Check or Add flow, no change to the home tiles he already approved apart from adding the one new tile. The 120 Hz rules in PERF-BRIEF.md (branch antigravity-fixes) apply here too. Work on this branch `antigravity-brand-page`, delete this file in the same commit, push, then reply with `git diff --stat`.

## The backend is live already (V179), call it through the app's own apiCall

- `apiCall('brandList',[])` -> `{ count, brands:[names], batches:[{ id, brand, n, mc, sup, lot, mfg, exp, q, u, bal, storage, place, photos:[urls], coa, reg, note, upd, by }] }`
- `apiCall('brandSave',[batch])` -> `{ ok, id, balance }`. Pass `{ brand, n, mc, sup, lot, mfg, exp, q, u, bal, storage, place, photos:[urls], coa, note, by }`. No `id` means add; with `id` it updates that batch.
- `apiCall('brandTake',[id, who, qty, unit, note, rid])` -> `{ ok, balance, unit, taken, tracker, warning }`. `tracker` says which tracker row was reduced, `warning` is non-empty when the tracker could not be matched or written. Always show the warning on the card when it comes back.
- `apiCall('brandLog',[limit])` -> `{ count, rows:[{ id, at, batch, brand, n, lot, who, q, u, bal, place, note }] }`

## What to build

1. One new tile on the home screen, after Store places: **Brands**, subtitle "Purchased brand batches, photos and takes".
2. The page: a search box (brand or material), a row of brand chips to filter, and the list of batches as rows showing brand, material name, lot and remaining balance with its unit.
3. A batch card: the photos as a small strip that opens full size when tapped, then brand, material, RD code, supplier, lot, MFG, EXP, quantity, balance, storage, place, COA link if there is one, notes, and when it was added and by whom. A **Take** button and an **Edit** button.
4. Take: asks who (prefill from the saved profile), how much and in which unit (default the batch's unit), and an optional note. On save call brandTake, then refresh the row and show the new balance. If `warning` comes back, show it clearly in the card.
5. Add or edit a batch: the same fields, the place picked from the existing places, and up to four box photos uploaded the same way the app already uploads label photos. Photos stay private in Drive; never create a public link.
6. Its own log: a segmented switch at the top of the Brands page, Batches and Log. Log shows brandLog rows newest first: when, brand, material, lot, who, how much, balance after, the note, and any tracker warning.
7. Everything works at phone width, keeps the current typography and colours, and respects reduced motion.

Nothing here writes to Purchased or Dispensed Inventory directly: only brandTake does, through the backend, which is where the tracker match lives.
